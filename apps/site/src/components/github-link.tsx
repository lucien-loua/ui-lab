import { Hint } from "@/components/hint";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";

const repository = "https://github.com/lucien-loua/ui-lab";

const GithubLink = () => (
  <Hint label="View on GitHub">
    <Button
      variant="outline"
      size="icon"
      render={
        <a href={repository} target="_blank" rel="noreferrer" aria-label="UI Lab on GitHub" />
      }
    >
      <Logo.Github />
    </Button>
  </Hint>
);

export { GithubLink };
