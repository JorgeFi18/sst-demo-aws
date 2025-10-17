import { login } from "../actions";

export default async function LoginPage() {
  await login();
  return null;
}
