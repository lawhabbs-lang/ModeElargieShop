import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { subscribeSchema, type SubscribeInfo } from "@shared/schema";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

export default function EmailSubscribeModal() {
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) {
      localStorage.setItem("mode_elargie_popup_shown", "true");
    }
  };

  const form = useForm<SubscribeInfo>({
    resolver: zodResolver(subscribeSchema),
    defaultValues: {
      email: "",
    },
  });

  const subscribeMutation = useMutation({
    mutationFn: (data: SubscribeInfo) => 
      apiRequest("POST", "/api/subscribe", data),
    onSuccess: () => {
      toast({
        title: "Successfully subscribed!",
        description: "You'll receive updates about our latest collections.",
      });
      setIsOpen(false);
      localStorage.setItem("mode_elargie_subscribed", "true");
      localStorage.setItem("mode_elargie_popup_shown", "true");
    },
    onError: () => {
      toast({
        title: "Subscription failed",
        description: "Please try again later.",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    const hasSubscribed = localStorage.getItem("mode_elargie_subscribed");
    const hasSeenPopup = localStorage.getItem("mode_elargie_popup_shown");
    
    if (!hasSubscribed && !hasSeenPopup) {
      const timer = setTimeout(() => {
        setIsOpen(true);
      }, 5000); // Show after 5 seconds

      return () => clearTimeout(timer);
    }
  }, []);

  const onSubmit = (data: SubscribeInfo) => {
    subscribeMutation.mutate(data);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md" data-testid="modal-subscribe">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl" data-testid="heading-subscribe">
            Stay Updated
          </DialogTitle>
          <DialogDescription data-testid="text-subscribe-description">
            Subscribe to receive exclusive offers and updates on our latest collections.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email Address</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="your@email.com"
                      {...field}
                      data-testid="input-subscribe-email"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-3">
              <Button
                type="submit"
                className="flex-1"
                disabled={subscribeMutation.isPending}
                data-testid="button-subscribe-submit"
              >
                {subscribeMutation.isPending ? "Subscribing..." : "Subscribe"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsOpen(false)}
                data-testid="button-subscribe-close"
              >
                Maybe Later
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
