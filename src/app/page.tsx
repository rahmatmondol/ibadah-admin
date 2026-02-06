import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8 pb-20 gap-16 sm:p-20 font-[family-name:var(--font-geist-sans)]">
      <main className="flex flex-col gap-8 row-start-2 items-center sm:items-start text-center sm:text-left">
        <h1 className="text-4xl font-bold">Ibadah Admin Panel</h1>
        <p className="text-lg text-muted-foreground max-w-md">
          Manage your Ibadah application content, users, and analytics from a centralized dashboard.
        </p>

        <div className="flex gap-4 items-center flex-col sm:flex-row">
          <Button asChild size="lg">
            <Link href="/login">
              Login to Admin
            </Link>
          </Button>
          <Button variant="outline" size="lg" asChild>
            <Link href="/dashboard">
              View Dashboard (Demo)
            </Link>
          </Button>
        </div>
      </main>
      <footer className="row-start-3 flex gap-6 flex-wrap items-center justify-center text-sm text-muted-foreground">
        &copy; {new Date().getFullYear()} Ibadah. All rights reserved.
      </footer>
    </div>
  );
}
