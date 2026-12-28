import type { Metadata } from 'next';
import { FormError } from '@/components/form';
import { getProfile } from '@/lib/profile';
import { ProfileForm } from './profile-form';

export const metadata: Metadata = { title: 'Edit profile' };

export default async function EditProfilePage() {
  const answer = await getProfile('/profile');

  return (
    <>
      <h1 className="text-3xl font-semibold">Edit Profile</h1>
      <p className="mt-2 mb-5 text-muted">
        Update the details linked to your Homevia account.
      </p>
      {answer.ok ? (
        <ProfileForm profile={answer.data} />
      ) : (
        <FormError message={answer.message} />
      )}
    </>
  );
}
