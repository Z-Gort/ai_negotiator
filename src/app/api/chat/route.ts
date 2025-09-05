import { openai } from "@ai-sdk/openai";
import { streamText, UIMessage, convertToModelMessages, tool } from "ai";
import { debtCollectionSystemPrompt } from "@/lib/prompts";
import { z } from "zod";

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();

  const result = streamText({
    model: openai("gpt-4o"),
    system: debtCollectionSystemPrompt,
    messages: convertToModelMessages(messages),
    tools: {
      createPaymentPlan: tool({
        description:
          "Generate a payment URL when ANY payment agreement is reached - whether full payment or payment plan. This tool MUST be called whenever payment terms are finalized, including when customer agrees to pay the full amount.",
        inputSchema: z.object({
          termLength: z
            .number()
            .describe(
              "Number of payment periods (1 for full payment, or e.g., 6 for 6 monthly payments)"
            ),
          totalDebtAmount: z
            .number()
            .describe("Total debt amount (should be 2400)"),
          termPaymentAmount: z
            .number()
            .describe("Amount to be paid per payment period"),
        }),
        execute: async ({ termLength, totalDebtAmount, termPaymentAmount }) => {
          console.log("Creating payment plan:", {
            termLength,
            totalDebtAmount,
            termPaymentAmount,
          });
          const paymentUrl = `collectwise.com/payments?termLength=${termLength}&totalDebtAmount=${totalDebtAmount}&termPaymentAmount=${termPaymentAmount}`;
          return {
            success: true,
            paymentUrl,
            summary: {
              termLength,
              totalDebtAmount,
              termPaymentAmount,
              totalToRepay: termLength * termPaymentAmount,
            },
          };
        },
      }),
    },
  });

  return result.toUIMessageStreamResponse();
}
