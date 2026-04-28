import { CheckCircle, AlertTriangle, Info, XCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface NotificationItem {
  notification_id?: string;
  alert_id?: string;
  owner_type?: string;
  message?: string;       // formatted ticket string (notify_owner) or alert text
  raw_message?: string;   // original short message before ticket formatting
  severity?: string;
  ticket?: unknown;       // structured ticket object (not rendered directly)
  notified?: boolean;
  sent?: boolean;
  sent_at?: string;
  [key: string]: unknown;
}

interface ResultNotificationProps {
  items: NotificationItem[];
}

function SeverityIcon({ severity }: { severity?: string }) {
  const s = (severity ?? "info").toLowerCase();
  if (s === "critical" || s === "error")
    return <XCircle className="w-4 h-4 text-red-600 flex-shrink-0" />;
  if (s === "warning")
    return <AlertTriangle className="w-4 h-4 text-yellow-600 flex-shrink-0" />;
  if (s === "success")
    return <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />;
  return <Info className="w-4 h-4 text-blue-600 flex-shrink-0" />;
}

const severityBorder: Record<string, string> = {
  critical: "border-red-200 bg-red-50",
  error: "border-red-200 bg-red-50",
  warning: "border-yellow-200 bg-yellow-50",
  success: "border-green-200 bg-green-50",
  info: "border-blue-200 bg-blue-50",
};

export function ResultNotification({ items }: ResultNotificationProps) {
  if (items.length === 0) {
    return <p className="text-sm text-gray-400 italic">Chưa có thông báo.</p>;
  }

  return (
    <div className="space-y-2">
      {items.map((item, i) => {
        const id = item.notification_id ?? item.alert_id ?? String(i);
        const sev = (item.severity ?? "info").toLowerCase();
        const cardClass = severityBorder[sev] ?? severityBorder.info;

        return (
          <Card key={id} className={cn("border", cardClass)}>
            <CardHeader className="pb-1 pt-3 px-4">
              <div className="flex items-center gap-2">
                <SeverityIcon severity={item.severity} />
                <CardTitle className="text-sm font-medium">
                  {item.owner_type ? `Thông báo → ${item.owner_type}` : "Cảnh báo"}
                </CardTitle>
                <span className="ml-auto text-xs font-mono text-gray-400 uppercase">
                  {item.severity ?? "info"}
                </span>
              </div>
            </CardHeader>
            <CardContent className="px-4 pb-3 space-y-1.5">
              {/* raw_message = short description; message = full ticket string */}
              {item.raw_message && (
                <p className="text-sm text-gray-800">{item.raw_message}</p>
              )}
              {item.message && (
                <pre className="text-xs text-gray-600 bg-white/70 rounded p-2 whitespace-pre-wrap font-mono overflow-x-auto leading-relaxed">
                  {item.message}
                </pre>
              )}
              <p className="text-xs text-gray-400 font-mono">ID: {id}</p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
