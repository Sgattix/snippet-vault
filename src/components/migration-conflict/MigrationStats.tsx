import { IconDeviceLaptop, IconCloud } from "@tabler/icons-react";

interface MigrationStatsProps {
  localCount: number;
  cloudCount: number;
}

export function MigrationStats({
  localCount,
  cloudCount,
}: MigrationStatsProps) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="rounded-lg border p-4">
        <div className="flex items-center gap-2 mb-2">
          <IconDeviceLaptop className="h-5 w-5 text-blue-500" />
          <h3 className="font-semibold">Locale</h3>
        </div>
        <p className="text-3xl font-bold">{localCount}</p>
        <p className="text-sm text-muted-foreground">snippets found</p>
      </div>
      <div className="rounded-lg border p-4">
        <div className="flex items-center gap-2 mb-2">
          <IconCloud className="h-5 w-5 text-purple-500" />
          <h3 className="font-semibold">Cloud</h3>
        </div>
        <p className="text-3xl font-bold">{cloudCount}</p>
        <p className="text-sm text-muted-foreground">snippets found</p>
      </div>
    </div>
  );
}
