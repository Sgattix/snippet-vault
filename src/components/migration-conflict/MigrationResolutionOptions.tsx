import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { IconCloud, IconDeviceLaptop } from "@tabler/icons-react";

interface MigrationResolutionOptionsProps {
  selectedAction: "keep-local" | "keep-cloud" | "merge";
  localCount: number;
  cloudCount: number;
  mergeCount: number;
  onActionChange: (action: "keep-local" | "keep-cloud" | "merge") => void;
}

export function MigrationResolutionOptions({
  selectedAction,
  localCount,
  cloudCount,
  mergeCount,
  onActionChange,
}: MigrationResolutionOptionsProps) {
  return (
    <RadioGroup
      value={selectedAction}
      onValueChange={(v: any) => onActionChange(v)}
    >
      <div className="space-y-3">
        {/* Keep Local */}
        <div className="flex items-start space-x-3 rounded-lg border p-4 cursor-pointer hover:bg-accent">
          <RadioGroupItem value="keep-local" id="keep-local" />
          <Label htmlFor="keep-local" className="cursor-pointer flex-1">
            <div className="font-semibold flex items-center gap-2">
              <IconDeviceLaptop className="h-4 w-4" />
              Keep Local
              <Badge variant="destructive" className="ml-auto">
                Overwrites Cloud
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Replaces all snippets in the cloud ({cloudCount}) with local ones ({localCount}). Cloud snippets will be deleted.
            </p>
          </Label>
        </div>

        {/* Keep Cloud */}
        <div className="flex items-start space-x-3 rounded-lg border p-4 cursor-pointer hover:bg-accent">
          <RadioGroupItem value="keep-cloud" id="keep-cloud" />
          <Label htmlFor="keep-cloud" className="cursor-pointer flex-1">
            <div className="font-semibold flex items-center gap-2">
              <IconCloud className="h-4 w-4" />
              Keep Cloud
              <Badge variant="destructive" className="ml-auto">
                Delete Local
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Keeps only the cloud snippets ({cloudCount}). Local snippets ({localCount}) will be discarded.
            </p>
          </Label>
        </div>

        {/* Merge */}
        <div className="flex items-start space-x-3 rounded-lg border-2 border-primary p-4 cursor-pointer bg-accent">
          <RadioGroupItem value="merge" id="merge" />
          <Label htmlFor="merge" className="cursor-pointer flex-1">
            <div className="font-semibold flex items-center gap-2">
              <IconCloud className="h-4 w-4" />
              <IconDeviceLaptop className="h-4 w-4" />
              Merge All
              <Badge variant="secondary" className="ml-auto">
                Recommended
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Combines local and cloud snippets. Total: {mergeCount} snippets.
              Duplicates will be avoided.
            </p>
          </Label>
        </div>
      </div>
    </RadioGroup>
  );
}
