import { Loader2 } from "lucide-react";

interface LoadingScreenProps {
  variant?: "fullscreen" | "container" | "view-detail-modal";
}

const LoadingScreen = ({ variant = "fullscreen" }: LoadingScreenProps) => {
  return (
    <div
      className={`flex w-full items-center justify-center bg-white! ${
        variant === "fullscreen"
          ? "h-dvh"
          : variant === "view-detail-modal"
            ? "h-60"
            : "h-full"
      }`}
    >
      <Loader2 className="text-accent h-20 w-20 animate-spin" />
    </div>
  );
};

export default LoadingScreen;
