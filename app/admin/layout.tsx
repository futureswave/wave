// Cancels the space the root layout keeps for the public navigation, which admin pages do not show.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="-mt-14 min-h-screen bg-[#0a0a0a] md:-ml-14 md:mt-0">{children}</div>;
}
