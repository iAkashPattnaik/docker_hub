import { Parameter } from "../lib/data";

interface ParameterTableProps {
  parameters: Parameter[];
}

export function ParameterTable({ parameters }: ParameterTableProps) {
  if (!parameters || parameters.length === 0) return null;

  return (
    <div className="overflow-x-auto rounded-md border border-border">
      <table className="w-full text-sm text-left">
        <thead className="bg-muted text-muted-foreground">
          <tr>
            <th className="px-4 py-2 font-medium">Parameter</th>
            <th className="px-4 py-2 font-medium">Type</th>
            <th className="px-4 py-2 font-medium">Required</th>
            <th className="px-4 py-2 font-medium">Default</th>
            <th className="px-4 py-2 font-medium">Description</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {parameters.map((param, index) => (
            <tr
              key={index}
              className="bg-card hover:bg-muted/50 transition-colors"
            >
              <td className="px-4 py-3 font-mono text-primary whitespace-nowrap">
                {param.name}
                {param.buildkitOnly && (
                  <span className="ml-2 inline-flex items-center rounded-sm bg-blue-500/10 px-1.5 py-0.5 text-xs font-medium text-blue-400 ring-1 ring-inset ring-blue-500/20">
                    BuildKit
                  </span>
                )}
              </td>
              <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                {param.type}
              </td>
              <td className="px-4 py-3">
                {param.required ? (
                  <span className="text-destructive font-medium">Yes</span>
                ) : (
                  <span className="text-muted-foreground">No</span>
                )}
              </td>
              <td className="px-4 py-3 font-mono text-xs">
                {param.default !== null ? (
                  param.default
                ) : (
                  <span className="text-muted-foreground italic">null</span>
                )}
              </td>
              <td className="px-4 py-3 text-sm text-foreground">
                {param.description}
                {param.allowedValues && (
                  <div className="mt-1 text-xs text-muted-foreground font-mono">
                    Allowed: {param.allowedValues.join(" | ")}
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
