import MasukForm from '@/components/MasukForm';
export default async function Masuk({ searchParams }) {
  const sp = await searchParams;
  return <MasukForm serverError={sp?.error ? 'PIN salah, coba lagi ya' : ''} />;
}
