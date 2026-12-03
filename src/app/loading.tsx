import { Spinner } from "@/contexts/shared/interfaces/components/ui/spinner";

export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
      <Spinner className="scale-125" />
    </div>
  );
}
