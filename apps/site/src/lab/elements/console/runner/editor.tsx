import { CodeEditor } from "@/components/code/code-editor";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { useRunner } from "@/lab/elements/console/runner/context";

const Editor = () => {
  const { state, actions } = useRunner();
  return (
    <Field invalid={state.problem !== ""} className="h-full gap-0">
      <FieldLabel className="sr-only">
        {state.mode === "act" ? "Steps for act()" : "Input for query()"}
      </FieldLabel>
      <CodeEditor
        lang="json"
        value={state.source}
        onValueChange={(text) => {
          actions.setSource(text);
        }}
      />
      {state.problem !== "" && (
        <FieldError className="border-t px-3 py-1.5">{state.problem}</FieldError>
      )}
    </Field>
  );
};

export { Editor };
