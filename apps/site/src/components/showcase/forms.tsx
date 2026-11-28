import { MinusIcon, PlusIcon, StarIcon, XIcon } from "@phosphor-icons/react";
import { Demo } from "@/components/showcase/demo";
import { Checkbox, CheckboxIndicator } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import {
  FileInput,
  FileInputDropzone,
  FileInputItem,
  FileInputItemRemove,
  FileInputList,
  FileInputTrigger,
} from "@/components/ui/file-input";
import { Input, InputClear, InputGroup } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
} from "@/components/ui/number-input";
import {
  OTPInput,
  OTPInputGroup,
  OTPInputSeparator,
  OTPInputSlot,
} from "@/components/ui/otp-input";
import {
  PasswordInput,
  PasswordInputControl,
  PasswordInputToggle,
} from "@/components/ui/password-input";
import { Radio, RadioGroup, RadioIndicator } from "@/components/ui/radio";
import { Rating, RatingItem } from "@/components/ui/rating";
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@/components/ui/segmented-control";
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
} from "@/components/ui/slider";
import { Switch, SwitchThumb } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  TokenInput,
  TokenInputEditor,
  TokenInputToken,
  TokenInputTokenRemove,
} from "@/components/ui/token-input";
import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuEmpty,
  TriggerMenuInput,
  TriggerMenuItem,
  TriggerMenuList,
} from "@/components/ui/trigger-menu";

const people = [
  { value: "hollis", label: "Hollis Grant" },
  { value: "ines", label: "Inès Moreau" },
  { value: "kofi", label: "Kofi Mensah" },
];
const options = people.map((person) => (
  <TriggerMenuItem key={person.value} value={person.value} label={person.label}>
    {person.label}
  </TriggerMenuItem>
));
const triggers = [{ char: "@", type: "mention", items: people }];

function FormDemos() {
  return (
    <>
      <Demo name="Input">
        <Field className="max-w-xs">
          <FieldLabel>Website</FieldLabel>
          <InputGroup>
            <Input defaultValue="example.com" />
            <InputClear aria-label="Clear website" />
          </InputGroup>
          <FieldDescription>Shown on your public profile.</FieldDescription>
        </Field>
      </Demo>
      <Demo name="Field">
        <Field className="max-w-xs" invalid>
          <FieldLabel>Email</FieldLabel>
          <Input type="email" defaultValue="hollis@" />
          <FieldError>Enter a full email address.</FieldError>
        </Field>
        <Field className="max-w-xs" disabled>
          <FieldLabel>Disabled</FieldLabel>
          <Input placeholder="Not available" />
        </Field>
      </Demo>
      <Demo name="Label">
        <div className="flex w-full max-w-xs flex-col gap-2">
          <Label htmlFor="label-demo">Project name</Label>
          <Input id="label-demo" placeholder="Apollo" />
        </div>
      </Demo>
      <Demo name="Textarea">
        <Field className="max-w-xs">
          <FieldLabel>Message</FieldLabel>
          <Textarea placeholder="Type your message here…" />
        </Field>
      </Demo>
      <Demo name="Password Input">
        <Field className="max-w-xs">
          <FieldLabel>Password</FieldLabel>
          <PasswordInput defaultValue="correct horse">
            <PasswordInputControl />
            <PasswordInputToggle aria-label="Show password" />
          </PasswordInput>
        </Field>
      </Demo>
      <Demo name="Number Input">
        <Field className="max-w-40">
          <FieldLabel>Quantity</FieldLabel>
          <NumberInput defaultValue={1} min={1}>
            <NumberInputGroup>
              <NumberInputDecrement aria-label="Decrease">
                <MinusIcon aria-hidden />
              </NumberInputDecrement>
              <NumberInputControl />
              <NumberInputIncrement aria-label="Increase">
                <PlusIcon aria-hidden />
              </NumberInputIncrement>
            </NumberInputGroup>
          </NumberInput>
        </Field>
      </Demo>
      <Demo name="OTP Input">
        <Field className="items-center">
          <FieldLabel>Verification code</FieldLabel>
          <OTPInput maxLength={6} defaultValue="123">
            <OTPInputGroup>
              {[0, 1, 2].map((index) => (
                <OTPInputSlot key={index} index={index} />
              ))}
            </OTPInputGroup>
            <OTPInputSeparator>
              <MinusIcon aria-hidden />
            </OTPInputSeparator>
            <OTPInputGroup>
              {[3, 4, 5].map((index) => (
                <OTPInputSlot key={index} index={index} />
              ))}
            </OTPInputGroup>
          </OTPInput>
        </Field>
      </Demo>
      <Demo name="Checkbox">
        {[
          { label: "Unchecked", props: {} },
          { label: "Checked", props: { defaultChecked: true } },
          { label: "Mixed", props: { defaultChecked: "indeterminate" as const } },
          { label: "Disabled", props: { disabled: true } },
        ].map(({ label, props }) => (
          <label key={label} className="flex w-32 items-center gap-2 text-sm">
            <Checkbox {...props}>
              <CheckboxIndicator />
            </Checkbox>
            {label}
          </label>
        ))}
      </Demo>
      <Demo name="Radio">
        <RadioGroup aria-label="Shipping speed" defaultValue="standard">
          {["standard", "express", "overnight"].map((speed) => (
            <label key={speed} className="flex items-center gap-2 text-sm capitalize">
              <Radio value={speed}>
                <RadioIndicator />
              </Radio>
              {speed}
            </label>
          ))}
        </RadioGroup>
      </Demo>
      <Demo name="Switch">
        <label className="flex items-center gap-2 text-sm">
          <Switch>
            <SwitchThumb />
          </Switch>
          Airplane mode
        </label>
        <label className="flex items-center gap-2 text-sm">
          <Switch defaultChecked>
            <SwitchThumb />
          </Switch>
          Weekly digest
        </label>
      </Demo>
      <Demo name="Segmented Control">
        <SegmentedControl aria-label="View" defaultValue="list">
          <SegmentedControlIndicator />
          <SegmentedControlItem value="list">List</SegmentedControlItem>
          <SegmentedControlItem value="grid">Grid</SegmentedControlItem>
          <SegmentedControlItem value="board">Board</SegmentedControlItem>
        </SegmentedControl>
      </Demo>
      <Demo name="Slider">
        <Slider defaultValue={50} className="max-w-xs">
          <SliderValue />
          <SliderControl>
            <SliderTrack>
              <SliderIndicator />
              <SliderThumb aria-label="Volume" />
            </SliderTrack>
          </SliderControl>
        </Slider>
        <Slider defaultValue={[20, 70]} className="max-w-xs">
          <SliderControl>
            <SliderTrack>
              <SliderIndicator />
              <SliderThumb index={0} aria-label="Minimum" />
              <SliderThumb index={1} aria-label="Maximum" />
            </SliderTrack>
          </SliderControl>
        </Slider>
      </Demo>
      <Demo name="Rating">
        <Rating aria-label="Rating" defaultValue={3}>
          <RatingItem>
            <StarIcon aria-hidden weight="fill" className="size-6" />
          </RatingItem>
        </Rating>
      </Demo>
      <Demo name="File Input">
        <FileInput multiple className="max-w-sm">
          <FileInputDropzone>
            <p>Drag and drop files here</p>
            <FileInputTrigger>Browse files</FileInputTrigger>
          </FileInputDropzone>
          <FileInputList aria-label="Files">
            <FileInputItem>
              {({ file }) => (
                <>
                  <span className="truncate">{file.name}</span>
                  <FileInputItemRemove aria-label={`Remove ${file.name}`}>
                    <XIcon aria-hidden />
                  </FileInputItemRemove>
                </>
              )}
            </FileInputItem>
          </FileInputList>
        </FileInput>
      </Demo>
      <Demo name="Trigger Menu">
        <TriggerMenu triggers={triggers}>
          <TriggerMenuInput
            aria-label="Comment"
            placeholder="Type @ to mention someone…"
            className="max-w-xs"
          />
          <TriggerMenuContent>
            <TriggerMenuEmpty>No one found</TriggerMenuEmpty>
            <TriggerMenuList>{options}</TriggerMenuList>
          </TriggerMenuContent>
        </TriggerMenu>
      </Demo>
      <Demo name="Token Input">
        <TokenInput
          renderToken={(token) => (
            <TokenInputToken>
              {token.label}
              <TokenInputTokenRemove />
            </TokenInputToken>
          )}
        >
          <TokenInputEditor
            aria-label="Message"
            placeholder="Type @ to mention someone…"
            className="max-w-xs"
          />
          <TriggerMenu triggers={triggers}>
            <TriggerMenuContent>
              <TriggerMenuEmpty>No one found</TriggerMenuEmpty>
              <TriggerMenuList>{options}</TriggerMenuList>
            </TriggerMenuContent>
          </TriggerMenu>
        </TokenInput>
      </Demo>
    </>
  );
}

export { FormDemos };
