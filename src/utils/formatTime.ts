export const formatTime = (ms: number): string => {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  const milliseconds = Math.floor((ms % 1000) / 10); // Show 2 digits

  const mStr = minutes > 0 ? `${minutes}:` : "";
  const sStr = minutes > 0 ? seconds.toString().padStart(2, "0") : seconds.toString();
  const msStr = milliseconds.toString().padStart(2, "0");

  return `${mStr}${sStr}.${msStr}`;
};
