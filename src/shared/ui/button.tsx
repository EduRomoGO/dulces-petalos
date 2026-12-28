import {
  Button as BaseButton,
  type ButtonProps as BaseButtonProps,
} from "@base-ui/react/button";
import { buttonClassName } from "./button-class-name";

type ButtonProps = Omit<BaseButtonProps, "className" | "style">;

export function Button(props: ButtonProps) {
  return <BaseButton {...props} className={buttonClassName} />;
}
