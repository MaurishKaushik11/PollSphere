'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Toaster, toast } from 'sonner';
import { Loader2, Heart, Plus, X } from 'lucide-react';

// Types
type Option = {
  id: string;
  text: string;
  votes?: number;
};

type Poll = {
  id: string;
  question: string;
  options: Option[];
  likes: number;
  created_at: string;
  userVote?: string; // ID of the option the current user voted for
};

export default function Home() {
  const [polls, setPolls] = useState<Poll[]>([]);
  const [newPollQuestion, setNewPollQuestion] = useState('');
  const [newPollOptions, setNewPollOptions] = useState(['', '']);
  const [isCreatingPoll, setIsCreatingPoll] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [userId] = useState(`user_${Math.random().toString(36).substr(2, 9)}`);

  // Fetch polls on component mount
  useEffect(() => {
    const fetchPolls = async () => {
      try {
        const response = await fetch('http://localhost:8000/polls/');
        if (response.ok) {
          const data = await response.json();
          setPolls(data);
        } else {
          console.error('Failed to fetch polls');
        }
      } catch (error) {
        console.error('Error fetching polls:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPolls();

    // Set up WebSocket connection for real-time updates
    const ws = new WebSocket(`ws://localhost:8000/ws/${userId}`);

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      
      if (data.type === 'vote_update') {
        setPolls(prevPolls => 
          prevPolls.map(poll => {
            if (poll.id === data.poll_id) {
              // Update the poll with the new vote
              return {
                ...poll,
                // If it's the current user's vote, update the userVote
                ...(data.user_id === userId && { userVote: data.option_id })
              };
            }
            return poll;
          })
        );
      } else if (data.type === 'like_update') {
        setPolls(prevPolls => 
          prevPolls.map(poll => 
            poll.id === data.poll_id 
              ? { ...poll, likes: data.likes } 
              : poll
          )
        );
      }
    };

    return () => {
      ws.close();
    };
  }, [userId]);

  const handleVote = async (pollId: string, optionId: string) => {
    try {
      const response = await fetch(`http://localhost:8000/polls/${pollId}/vote`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          poll_id: pollId,
          option_id: optionId,
          user_id: userId
        }),
      });

      if (response.ok) {
        toast.success('Vote submitted!');
      } else {
        const error = await response.json();
        toast.error(error.detail || 'Failed to submit vote');
      }
    } catch (error) {
      console.error('Error submitting vote:', error);
      toast.error('Failed to submit vote');
    }
  };

  const handleLike = async (pollId: string) => {
    try {
      const response = await fetch(`http://localhost:8000/polls/${pollId}/like`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: userId
        }),
      });

      const data = await response.json();
      
      if (response.ok) {
        toast.success(data.message);
      } else {
        toast.error(data.detail || 'Failed to like poll');
      }
    } catch (error) {
      console.error('Error liking poll:', error);
      toast.error('Failed to like poll');
    }
  };

  const handleCreatePoll = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newPollQuestion.trim() || newPollOptions.some(opt => !opt.trim())) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      const response = await fetch('http://localhost:8000/polls/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: newPollQuestion,
          options: newPollOptions.filter(opt => opt.trim()).map(opt => ({
            text: opt.trim()
          })),
        }),
      });

      if (response.ok) {
        const newPoll = await response.json();
        setPolls([newPoll, ...polls]);
        setNewPollQuestion('');
        setNewPollOptions(['', '']);
        setIsCreatingPoll(false);
        toast.success('Poll created successfully!');
      } else {
        const error = await response.json();
        toast.error(error.detail || 'Failed to create poll');
      }
    } catch (error) {
      console.error('Error creating poll:', error);
      toast.error('Failed to create poll');
    }
  };

  const addOption = () => {
    setNewPollOptions([...newPollOptions, '']);
  };

  const updateOption = (index: number, value: string) => {
    const newOptions = [...newPollOptions];
    newOptions[index] = value;
    setNewPollOptions(newOptions);
  };

  const removeOption = (index: number) => {
    if (newPollOptions.length <= 2) {
      toast.error('A poll must have at least 2 options');
      return;
    }
    const newOptions = newPollOptions.filter((_, i) => i !== index);
    setNewPollOptions(newOptions);
  };

  const getVotePercentage = (poll: Poll, optionId: string) => {
    const totalVotes = poll.options.reduce((total, opt) => total + (opt.votes || 0), 0);
    if (totalVotes === 0) return 0;
    const option = poll.options.find(opt => opt.id === optionId);
    return Math.round(((option?.votes || 0) / totalVotes) * 100);
  };

  return (
    <main className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">QuickPoll</h1>
          <p className="text-lg text-gray-600">Create and vote on polls in real-time</p>
        </div>

        {!isCreatingPoll ? (
          <div className="text-center mb-8">
            <Button onClick={() => setIsCreatingPoll(true)}>Create New Poll</Button>
          </div>
        ) : (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Create New Poll</CardTitle>
              <CardDescription>Enter your question and options below</CardDescription>
            </CardHeader>
            <form onSubmit={handleCreatePoll}>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="question">Question</Label>
                  <Input
                    id="question"
                    placeholder="Enter your question..."
                    value={newPollQuestion}
                    onChange={(e) => setNewPollQuestion(e.target.value)}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>Options</Label>
                  {newPollOptions.map((option, index) => (
                    <div key={index} className="flex space-x-2">
                      <Input
                        placeholder={`Option ${index + 1}`}
                        value={option}
                        onChange={(e) => updateOption(index, e.target.value)}
                      />
                      {newPollOptions.length > 2 && (
                        <Button 
                          type="button" 
                          variant="outline" 
                          size="icon"
                          onClick={() => removeOption(index)}
                        >
                          ×
                        </Button>
                      )}
                    </div>
                  ))}
                  <Button 
                    type="button" 
                    variant="outline" 
                    size="sm" 
                    className="mt-2"
                    onClick={addOption}
                  >
                    + Add Option
                  </Button>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => {
                    setIsCreatingPoll(false);
                    setNewPollQuestion('');
                    setNewPollOptions(['', '']);
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit">Create Poll</Button>
              </CardFooter>
            </form>
          </Card>
        )}

        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading polls...</p>
          </div>
        ) : (
          <div className="space-y-6">
            {polls.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500">No polls yet. Be the first to create one!</p>
              </div>
            ) : (
              polls.map((poll) => (
                <Card key={poll.id} className="overflow-hidden">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle>{poll.question}</CardTitle>
                        <CardDescription className="mt-1">
                          {new Date(poll.created_at).toLocaleDateString()}
                        </CardDescription>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="text-gray-500 hover:text-red-500"
                        onClick={() => handleLike(poll.id)}
                      >
                        ♥ {poll.likes || 0}
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {poll.options.map((option) => {
                        const percentage = getVotePercentage(poll, option.id);
                        const isUserVote = poll.userVote === option.id;
                        
                        return (
                          <div key={option.id} className="space-y-1">
                            <div className="flex justify-between text-sm">
                              <span className="font-medium">{option.text}</span>
                              <span className="text-gray-500">{percentage}%</span>
                            </div>
                            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                              <div 
                                className={`h-full ${isUserVote ? 'bg-blue-600' : 'bg-gray-400'}`}
                                style={{ width: `${percentage}%` }}
                              ></div>
                            </div>
                            <div className="flex justify-end">
                              <Button 
                                size="sm" 
                                variant={isUserVote ? 'default' : 'outline'}
                                className="text-xs h-7"
                                onClick={() => !isUserVote && handleVote(poll.id, option.id)}
                                disabled={poll.userVote === option.id}
                              >
                                {isUserVote ? 'Voted' : 'Vote'}
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}
      </div>
      <Toaster position="top-center" />
    </main>
  );
}
