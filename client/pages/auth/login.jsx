import Head from "next/head";
import LoginForm from "../../components/auth/LoginForm";

export default function LoginPage() {
  return (
    <>
      <Head><title>Log in · Kyu-R</title><meta name="description" content="Log in to continue learning with Kyu-R." /></Head>
      <LoginForm />
    </>
  );
}

LoginPage.layout = "auth";
