import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Waves } from 'lucide-react';
import Link from 'next/link';

export default function CitizenSignUpPage() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-background p-4">
      <div className="animated-background">
        <div className="line"></div>
        <div className="line"></div>
        <div className="line"></div>
        <div className="line"></div>
        <div className="line"></div>
        <div className="line"></div>
      </div>
      <Card className="mx-auto max-w-sm w-full bg-card/80 backdrop-blur-sm">
        <CardHeader className="space-y-1 text-center">
          <div className="inline-flex items-center gap-3 mb-4 justify-center">
              <div className="p-3 bg-primary rounded-lg">
                  <Waves className="w-6 h-6 text-primary-foreground" />
              </div>
              <CardTitle className="text-2xl font-bold text-primary">FloodWatch</CardTitle>
          </div>
          <CardDescription>Create a Citizen account to report floods</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" placeholder="John Doe" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input id="phone" type="tel" placeholder="+91 98765 43210" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" required />
            </div>
            <Button asChild type="submit" className="w-full">
                {/* In a real app, this would trigger a signup action */}
              <Link href="/report">Create Account</Link>
            </Button>
          </div>
          <div className="mt-4 text-center text-sm">
            Already have an account?{' '}
            <Link href="/report/login" className="underline">
              Sign in
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}