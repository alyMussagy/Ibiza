import { startTransition, type FormEvent } from "react";

/**
 * O React limpa o formulário depois de uma acção em `action`, mesmo quando há erro.
 * Enviar pelo `onSubmit` conserva o que a pessoa escreveu.
 */
export function keepValues(action: (data: FormData) => void) {
  return (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const data = new FormData(event.currentTarget, submitter);
    startTransition(() => action(data));
  };
}
