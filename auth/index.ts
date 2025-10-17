import { handle } from "hono/aws-lambda";
import { issuer } from "@openauthjs/openauth";
import { CodeUI } from "@openauthjs/openauth/ui/code";
import { CodeProvider } from "@openauthjs/openauth/provider/code";
import { subjects } from "./subjects";
import { Resource } from "sst";
import { SESv2Client, SendEmailCommand } from "@aws-sdk/client-sesv2";

const sesClient = new SESv2Client();

// In a real app, you would look up the user in your database
async function getUser(email: string) {
  // For this demo, we'll just use a static ID for any admin user
  // You could add logic here to check if the email is an admin email
  return "admin_user_123";
}

const app = issuer({
  subjects,
  providers: {
    code: CodeProvider(
      CodeUI({
        sendCode: async (claims: Record<string, string>, code: string) => {
          await sesClient.send(
            new SendEmailCommand({
              FromEmailAddress: Resource.AuthEmail.sender as string,
              Destination: {
                ToAddresses: [claims.email],
              },
              Content: {
                Simple: {
                  Subject: {
                    Data: `Tu código de acceso: ${code}`,
                  },
                  Body: {
                    Text: {
                      Data: `Hola! Tu código para iniciar sesión en el panel de administración es: ${code}`,
                    },
                  },
                },
              },
            })
          );
        },
      }),
    ),
  },
  success: async (ctx, value) => {
    if (value.provider === "code") {
      return ctx.subject("user", {
        id: await getUser(value.claims.email),
      });
    }
    throw new Error("Invalid provider");
  },
});

export const handler = handle(app);
