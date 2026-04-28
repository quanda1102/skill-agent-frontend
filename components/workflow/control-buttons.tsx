import { Play, Pause, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ControlButtonsProps {
  isRunning: boolean;
  onPlay?: () => void;
  onPause?: () => void;
  onReset?: () => void;
}

export function ControlButtons({ isRunning, onPlay, onPause, onReset }: ControlButtonsProps) {
  return (
    <div className="flex gap-2 flex-shrink-0">
      {!isRunning ? (
        <Button
          onClick={onPlay}
          size="sm"
          className="bg-green-600 hover:bg-green-700 text-white"
        >
          <Play className="w-4 h-4 mr-1.5" />
          Chạy
        </Button>
      ) : (
        <Button
          onClick={onPause}
          size="sm"
          variant="outline"
          className="border-orange-300 text-orange-600 hover:bg-orange-50"
        >
          <Pause className="w-4 h-4 mr-1.5" />
          Tạm dừng
        </Button>
      )}

      <Button
        onClick={onReset}
        size="sm"
        variant="outline"
        className="border-gray-300 text-gray-700 hover:bg-gray-50"
      >
        <RotateCw className="w-4 h-4 mr-1.5" />
        Xoá
      </Button>
    </div>
  );
}
