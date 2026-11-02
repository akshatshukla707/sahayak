import { redirect } from 'next/navigation';

export default function RegistrationRoute() {
  redirect('/login?mode=register');
}
