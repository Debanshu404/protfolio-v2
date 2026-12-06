import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export function NotFound() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center pt-24 pb-16 px-4 bg-[#FAFAF8]">
      <div className="editorial-card max-w-md w-full p-8 text-center space-y-6 bg-white">
        <div className="flex justify-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-sky-50 dark:bg-[#38BDF8]/10 text-[#38BDF8] border border-[#38BDF8]/20">
            <AlertTriangle className="h-7 w-7" />
          </div>
        </div>

        <div className="space-y-2">
          <span className="font-mono text-xs text-[#38BDF8] block uppercase tracking-wider font-semibold">
            STATUS: 404
          </span>
          <h1 className="editorial-headline text-3xl font-bold">
            Page Not Found
          </h1>
          <p className="font-sans text-sm text-zinc-500 leading-relaxed">
            The requested route does not exist or has been relocated.
          </p>
        </div>

        <div className="rounded-xl bg-black/[0.03] border border-black/[0.06] p-3.5 text-left font-mono text-[11px] text-zinc-600">
          <p className="text-zinc-400">// Router Diagnostics</p>
          <p className="text-red-500">RouteNotFound: 404 at runtime</p>
          <p className="text-teal-600">Resolution: Return to home view</p>
        </div>

        <div>
          <Link to="/">
            <Button variant="default" className="w-full gap-2 font-sans text-xs rounded-full py-3">
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Home</span>
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
