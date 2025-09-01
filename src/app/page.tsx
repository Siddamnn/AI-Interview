'use client';

import { useState, useEffect, useRef, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { UploadCloud, Send, Bot, User, Sparkles, Printer, Loader2 } from 'lucide-react';
import { generateInterviewQuestion } from '@/ai/flows/generate-interview-question';
import { analyzeUserResponse } from '@/ai/flows/analyze-user-response';
import { useToast } from "@/hooks/use-toast";
import { ChatMessage, type Message } from '@/components/chat-message';
import { cn } from '@/lib/utils';
import { fileToDataURI } from '@/lib/utils';

export default function MockInterviewAIPage() {
  const [step, setStep] = useState<'setup' | 'interview' | 'finished'>('setup');
  const [resumeDataUri, setResumeDataUri] = useState('');
  const [jobDescriptionText, setJobDescriptionText] = useState('');
  const [resumeFileName, setResumeFileName] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState(false);

  const [messages, setMessages] = useState<Message[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState('');

  const { toast } = useToast();
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const stopWords = ['stop', 'end interview'];

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (step === 'interview' && messages.length === 0) {
      const startInterview = async () => {
        setIsGenerating(true);
        setMessages([{ role: 'assistant', content: "Hello! I'm your AI interviewer. Let's begin. I'll ask you a few questions based on your resume and the job description." }]);
        try {
          const result = await generateInterviewQuestion({
            resume: resumeDataUri,
            jobDescription: jobDescriptionText,
            previousQuestionsAndAnswers: '',
          });
          setCurrentQuestion(result.question);
          setMessages(prev => [...prev, { role: 'assistant', content: result.question }]);
        } catch (error) {
          toast({ variant: 'destructive', title: 'Error', description: 'Could not generate the first question. Please try again.' });
          setStep('setup');
        } finally {
          setIsGenerating(false);
        }
      };
      startInterview();
    }
  }, [step, messages.length, resumeDataUri, jobDescriptionText, toast]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        toast({ variant: 'destructive', title: 'Invalid File Type', description: 'Please upload a PDF file.' });
        return;
      }
      setResumeFileName(file.name);
      setIsParsing(true);
      try {
        const dataUri = await fileToDataURI(file);
        setResumeDataUri(dataUri);
        toast({ title: 'Success', description: 'Resume processed successfully.' });
      } catch (error) {
        console.error('Error processing resume:', error);
        toast({ variant: 'destructive', title: 'Processing Error', description: (error as Error).message });
        setResumeFileName(null);
        setResumeDataUri('');
      } finally {
        setIsParsing(false);
      }
    }
  };
  
  const handleStartInterview = () => {
    if (resumeDataUri.trim() && jobDescriptionText.trim()) {
      setStep('interview');
    } else {
      toast({ variant: 'destructive', title: 'Missing Information', description: 'Please provide both your resume and job description content.' });
    }
  };

  const handleSendMessage = async (e: FormEvent<HTMLFormElement> | HTMLFormElement) => {
    // Support being called as an onSubmit handler (FormEvent) or programmatically with the form element.
    let form: HTMLFormElement;
    if ((e as FormEvent<HTMLFormElement>).currentTarget) {
      const ev = e as FormEvent<HTMLFormElement>;
      ev.preventDefault();
      form = ev.currentTarget as HTMLFormElement;
    } else {
      form = e as HTMLFormElement;
    }
    const formData = new FormData(form);
    const userInput = formData.get('message') as string;

    if (!userInput.trim() || isGenerating) return;

    form.reset();
    setMessages(prev => [...prev, { role: 'user', content: userInput }]);

    if (stopWords.some(word => userInput.toLowerCase().includes(word))) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'You have ended the interview. Thank you for your time!' }]);
      setStep('finished');
      return;
    }
    
    setIsGenerating(true);

    try {
      // 1. Analyze response
      const feedbackResult = await analyzeUserResponse({
        question: currentQuestion,
        answer: userInput,
        resume: resumeDataUri,
        jobDescription: jobDescriptionText,
      });
      setMessages(prev => [...prev, { role: 'feedback', content: feedbackResult.feedback }]);

      // 2. Generate next question
      const history = messages
        .filter(m => m.role === 'assistant' || m.role === 'user')
        .concat([{ role: 'user', content: userInput }])
        .reduce((acc, msg, i, arr) => {
          if (msg.role === 'assistant' && arr[i + 1]?.role === 'user') {
            acc.push(`Question: ${msg.content}\nAnswer: ${arr[i + 1].content}`);
          }
          return acc;
        }, [] as string[]).join('\n\n');

      const nextQuestionResult = await generateInterviewQuestion({
        resume: resumeDataUri,
        jobDescription: jobDescriptionText,
        previousQuestionsAndAnswers: history,
      });
      
      setCurrentQuestion(nextQuestionResult.question);
      setMessages(prev => [...prev, { role: 'assistant', content: nextQuestionResult.question }]);

    } catch (error) {
      console.error(error);
      toast({ variant: 'destructive', title: 'An Error Occurred', description: 'There was an issue with the AI. Please try sending your message again.' });
    } finally {
      setIsGenerating(false);
    }
  };
  
  const SetupView = () => (
    <Card className="w-full max-w-4xl mx-auto animate-in fade-in-50 duration-500">
      <CardHeader className="text-center">
        <CardTitle className="font-headline text-4xl">MockInterviewAI</CardTitle>
        <CardDescription className="text-lg">Upload your resume and JD, practice with an AI interviewer, and get feedback in real time.</CardDescription>
      </CardHeader>
      <CardContent className="grid md:grid-cols-2 gap-8 p-8">
        <div className="space-y-4">
          <Label htmlFor="resume-upload" className="text-lg font-semibold">Your Resume</Label>
          <div className="relative flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50 transition-colors">
            {isParsing ? (
              <>
                <Loader2 className="w-8 h-8 text-muted-foreground animate-spin" />
                <p className="mt-2 text-sm text-muted-foreground">Processing PDF...</p>
              </>
            ) : (
              <>
                <UploadCloud className="w-8 h-8 text-muted-foreground" />
                <p className="mt-2 text-sm text-muted-foreground">
                  {resumeFileName || 'Click or drag to upload PDF'}
                </p>
                <Input id="resume-upload" type="file" accept=".pdf" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleFileChange} disabled={isParsing} />
              </>
            )}
          </div>
        </div>
        <div className="space-y-4">
          <Label htmlFor="jd-text" className="text-lg font-semibold">Job Description</Label>
          <Textarea
            id="jd-text"
            placeholder="Paste the job description here..."
            className="min-h-[200px] text-sm h-full"
            value={jobDescriptionText}
            onChange={(e) => setJobDescriptionText(e.target.value)}
          />
        </div>
      </CardContent>
      <CardFooter className="flex justify-center p-6">
        <Button size="lg" onClick={handleStartInterview} disabled={!resumeDataUri || !jobDescriptionText || isParsing}>Start Interview</Button>
      </CardFooter>
    </Card>
  );

  const InterviewView = () => (
    <Card className="w-full max-w-3xl mx-auto h-[90vh] flex flex-col animate-in fade-in-50 duration-500">
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="relative">
            <Bot className="w-10 h-10 text-primary" />
            <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full bg-green-500 border-2 border-card" />
          </div>
          <div>
            <CardTitle className="font-headline text-2xl">AI Interviewer</CardTitle>
            <CardDescription>Online</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent ref={chatContainerRef} className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((message, index) => (
          <ChatMessage key={index} message={message} />
        ))}
        {isGenerating && (
          <div className="flex items-start gap-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground"><Bot size={20} /></div>
            <div className="bg-white rounded-lg p-3 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-muted-foreground animate-bounce [animation-delay:-0.3s]"></span>
                <span className="h-2 w-2 rounded-full bg-muted-foreground animate-bounce [animation-delay:-0.15s]"></span>
                <span className="h-2 w-2 rounded-full bg-muted-foreground animate-bounce"></span>
            </div>
          </div>
        )}
      </CardContent>
      <CardFooter className="p-4 border-t">
        <form onSubmit={handleSendMessage} className="flex w-full items-center gap-2">
          <Textarea
            name="message"
            placeholder="Type your answer..."
            className="min-h-[40px] max-h-[120px] resize-none"
            rows={1}
            disabled={isGenerating}
            onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  const formEl = e.currentTarget.form;
                  if (formEl) handleSendMessage(formEl as HTMLFormElement);
                }
            }}
          />
          <Button type="submit" size="icon" disabled={isGenerating}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </CardFooter>
    </Card>
  );

  const FinishedView = () => (
    <Card className="w-full max-w-3xl mx-auto text-center p-8 animate-in fade-in-50 duration-500">
      <CardHeader>
        <CardTitle className="font-headline text-3xl">Interview Complete!</CardTitle>
        <CardDescription>You can review and print your interview transcript below.</CardDescription>
      </CardHeader>
      <CardContent id="transcript" className="max-h-[50vh] overflow-y-auto my-6 text-left p-6 bg-white rounded-lg border">
         <h1 className="text-2xl font-bold font-headline mb-4 print:block hidden">Interview Transcript</h1>
        {messages.map((message, index) => (
          <div key={index} className={cn("flex items-start gap-3 my-4", message.role === 'user' && 'justify-end')}>
            {(message.role === 'assistant' || message.role === 'feedback') && 
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground print:hidden">
                {message.role === 'feedback' ? <Sparkles size={20} /> : <Bot size={20} />}
              </div>
            }
             <div className="max-w-[85%]">
                <p className="font-bold text-sm mb-1 print:block">
                  {message.role === 'user' ? 'You' : message.role === 'assistant' ? 'Interviewer' : 'Feedback'}
                </p>
                <p className="text-sm">{message.content}</p>
              </div>
            {message.role === 'user' && 
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-muted-foreground print:hidden"><User size={20}/></div>
            }
          </div>
        ))}
      </CardContent>
      <CardFooter className="justify-center">
        <Button onClick={() => window.print()}>
          <Printer className="mr-2 h-4 w-4" />
          Print Transcript
        </Button>
      </CardFooter>
    </Card>
  );

  return (
    <main className="flex items-center justify-center min-h-screen w-full p-4">
      {step === 'setup' && <SetupView />}
      {step === 'interview' && <InterviewView />}
      {step === 'finished' && <FinishedView />}
    </main>
  );
}
