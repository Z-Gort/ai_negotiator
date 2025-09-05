"use client";

import { useChat, UIMessage } from "@ai-sdk/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowUp } from "lucide-react";

export default function Chat() {
  const [input, setInput] = useState("");
  const initialMessages: UIMessage[] = [
    {
      id: "initial",
      role: "assistant",
      parts: [
        {
          type: "text",
          text: "Hello! Our records show that you currently owe $2400. Are you able to resolve this debt today?",
        },
      ],
    },
  ];

  const { messages, sendMessage } = useChat({
    messages: initialMessages,
  });
  return (
    <div className="flex flex-col w-full max-w-4xl pt-10 pb-32 mx-auto px-4">
      {/* Header */}
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-semibold text-foreground mb-2">
          CollectWise Payment Portal
        </h1>
        <p className="text-sm text-muted-foreground">
          Let&apos;s work together to resolve your outstanding debt with a
          payment plan that works for you
        </p>
      </div>
      {messages.map((message) => (
        <div key={message.id} className="mb-4">
          {message.role === "user" ? (
            <div className="flex justify-end">
              <div className="rounded-lg px-3 py-2 border border-primary text-foreground max-w-[80%]">
                <div className="text-sm whitespace-pre-wrap">
                  {message.parts.map((part) =>
                    part.type === "text" ? part.text : null
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex justify-start">
              <div className="rounded-lg px-3 py-2 bg-muted text-foreground max-w-[80%]">
                <div className="text-sm whitespace-pre-wrap">
                  {message.parts.map((part, i) => {
                    if (part.type === "text") {
                      return part.text;
                    } else if (part.type === "tool-createPaymentPlan") {
                      // Check if tool execution is complete and has results
                      if ("output" in part && part.output) {
                        const result = part.output as {
                          summary: {
                            totalDebtAmount: number;
                            termPaymentAmount: number;
                            termLength: number;
                          };
                          paymentUrl: string;
                        };
                        return (
                          <div key={`${message.id}-${i}`} className="space-y-3">
                            <div className="font-medium text-green-600 dark:text-green-400">
                              ✅ Payment Plan Created Successfully!
                            </div>
                            <div className="bg-background border border-border rounded-lg p-3 space-y-2">
                              <div className="text-xs text-muted-foreground uppercase tracking-wide">
                                Payment Details
                              </div>
                              <div className="space-y-1">
                                <div>
                                  <span className="font-medium">
                                    Total Amount:
                                  </span>{" "}
                                  ${result.summary.totalDebtAmount}
                                </div>
                                <div>
                                  <span className="font-medium">
                                    Payment Amount:
                                  </span>{" "}
                                  ${result.summary.termPaymentAmount}
                                </div>
                                <div>
                                  <span className="font-medium">
                                    Number of Payments:
                                  </span>{" "}
                                  {result.summary.termLength}
                                </div>
                              </div>
                            </div>
                            <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
                              <div className="text-xs text-blue-600 dark:text-blue-400 uppercase tracking-wide mb-2">
                                Your Payment Link
                              </div>
                              <div className="font-mono text-sm text-blue-700 dark:text-blue-300 break-all">
                                {result.paymentUrl}
                              </div>
                            </div>
                            <div className="text-xs text-muted-foreground">
                              Please save this payment link to complete your
                              payment arrangement.
                            </div>
                          </div>
                        );
                      } else {
                        // Tool is still executing or failed
                        return (
                          <div
                            key={`${message.id}-${i}`}
                            className="text-muted-foreground text-sm"
                          >
                            Processing payment plan...
                          </div>
                        );
                      }
                    }
                    return null;
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      ))}
      <div className="fixed bottom-0 left-0 right-0 bg-background border-t border-border p-4">
        <div className="max-w-4xl mx-auto">
          <div className="relative border border-input rounded-lg bg-background focus-within:ring-2 focus-within:ring-ring">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage({ text: input });
                setInput("");
              }}
            >
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your message..."
                className="w-full px-3 py-2 bg-transparent border-0 text-sm placeholder:text-muted-foreground focus-visible:outline-none resize-none"
                rows={1}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    const form = e.currentTarget.form;
                    if (form) {
                      const submitEvent = new Event("submit", {
                        bubbles: true,
                        cancelable: true,
                      });
                      form.dispatchEvent(submitEvent);
                    }
                  }
                }}
              />
              <div className="absolute bottom-2 right-2">
                <Button
                  type="submit"
                  disabled={!input.trim()}
                  size="sm"
                  className="h-6 w-6 p-0 rounded-full"
                >
                  <ArrowUp className="h-3 w-3" />
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
