import { type ComponentProps } from "react";
import { Copy, Check } from "lucide-react";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";

type CodeBlockProps = ComponentProps<"pre"> & {
  "data-title"?: string;
};

// MDX components render as static HTML, so the copy handler lives in a
// script on the blog post page and finds these blocks by data attributes.
export function CodeBlock({ children, ...props }: CodeBlockProps) {
  const title = props["data-title"];

  return (
    <div data-code-block className="group relative rounded-xl overflow-hidden border border-border my-6">
      {title && (
        <div className="px-4 py-2 text-xs font-medium border-b border-border bg-muted/50 text-foreground">
          {title}
        </div>
      )}
      <Button
        type="button"
        data-copy-code
        variant="outline"
        size="icon"
        className={cn(
          "absolute z-10 size-8 text-primary cursor-pointer right-3 bg-background opacity-100 lg:opacity-0 lg:group-hover:opacity-100 focus-visible:opacity-100 data-copied:opacity-100 transition-opacity rounded-md border border-border shadow-none",
          title ? "top-13" : "top-3"
        )}
        aria-label="Copy code"
      >
        <Copy data-icon="copy" className="size-4" />
        <Check data-icon="check" className="size-4 hidden" />
      </Button>
      <pre {...props} className={cn("p-4 pr-14 m-0! overflow-x-auto text-sm", props.className)}>
        {children}
      </pre>
    </div>
  );
}
