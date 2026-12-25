import Head from "next/head";
import RegisterForm from "../../components/auth/RegisterForm";

export default function RegisterPage() {
  return (
    <>
      <Head><title>Create an account · Kyu-R</title><meta name="description" content="Create a Kyu-R account to learn and share quizzes." /></Head>
      <RegisterForm />
    </>
  );
}

RegisterPage.layout = "auth";
