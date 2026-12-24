'use client';
import { confetti } from '@/lib/confetti';
export default function ConfettiButton({ children }) { return <button className="btn alt" onClick={confetti}>{children}</button>; }
