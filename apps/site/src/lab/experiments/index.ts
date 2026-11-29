import { combobox } from "@/lab/experiments/combobox";
import { dialog } from "@/lab/experiments/dialog";
import { field } from "@/lab/experiments/field";
import { numberInput } from "@/lab/experiments/number-input";
import { otpInput } from "@/lab/experiments/otp-input";
import { select } from "@/lab/experiments/select";
import { tabs } from "@/lab/experiments/tabs";

const experiments = [select, combobox, field, tabs, numberInput, otpInput, dialog];

export { experiments };
