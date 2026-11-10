import { cn } from "@mui-verse/ui/utils/cn";

type IconTextButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  ref?: React.Ref<HTMLButtonElement>;
};

export function IconTextButton({
  ref,
  children,
  className,
  ...rest
}: IconTextButtonProps) {
  return (
    <button
      ref={ref}
      type="button"
      className={cn(
        "hover:shadow-button-hover shrink-0 cursor-pointer rounded-full p-1.5",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export function IconSquareButton({ className, ...props }: IconTextButtonProps) {
  return (
    <IconTextButton
      {...props}
      className={cn("aspect-square shrink-0 rounded-lg", className)}
    />
  );
}

export function IconGhostButton({
  ref,
  children,
  className,
  ...rest
}: IconTextButtonProps) {
  return (
    <button
      ref={ref}
      type="button"
      className={cn(
        "flex shrink-0 cursor-pointer items-center justify-center rounded-lg",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
