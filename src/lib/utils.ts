import { Timestamp } from 'firebase/firestore';

export function formatDate(date: any): string {
  if (!date) return '...';
  
  // Handle Firestore Timestamp
  if (date instanceof Timestamp) {
    return date.toDate().toLocaleDateString();
  }
  
  // Handle serverTimestamp placeholder (sent from client but not yet on server)
  if (typeof date === 'object' && 'seconds' in date) {
    return new Date(date.seconds * 1000).toLocaleDateString();
  }

  // Handle ISO string or Date object
  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return '...';
    return d.toLocaleDateString();
  } catch (_e) {
    return '...';
  }
}

export function formatTime(date: any): string {
  if (!date) return '';
  
  let d: Date;
  if (date instanceof Timestamp) {
    d = date.toDate();
  } else if (typeof date === 'object' && 'seconds' in date) {
    d = new Date(date.seconds * 1000);
  } else {
    d = new Date(date);
  }

  if (isNaN(d.getTime())) return '';
  
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
