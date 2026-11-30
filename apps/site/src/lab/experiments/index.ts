import { accordion } from "@/lab/experiments/accordion";
import { alertDialog } from "@/lab/experiments/alert-dialog";
import { autocomplete } from "@/lab/experiments/autocomplete";
import { button } from "@/lab/experiments/button";
import { calendar } from "@/lab/experiments/calendar";
import { carousel } from "@/lab/experiments/carousel";
import { checkbox } from "@/lab/experiments/checkbox";
import { colorPicker } from "@/lab/experiments/color-picker";
import { collapsible } from "@/lab/experiments/collapsible";
import { command } from "@/lab/experiments/command";
import { combobox } from "@/lab/experiments/combobox";
import { dateInput } from "@/lab/experiments/date-input";
import { datePicker } from "@/lab/experiments/date-picker";
import { dialog } from "@/lab/experiments/dialog";
import { drawer } from "@/lab/experiments/drawer";
import { input } from "@/lab/experiments/input";
import { field } from "@/lab/experiments/field";
import { listbox } from "@/lab/experiments/listbox";
import { menubar } from "@/lab/experiments/menubar";
import { meter } from "@/lab/experiments/meter";
import { menu } from "@/lab/experiments/menu";
import { numberInput } from "@/lab/experiments/number-input";
import { pagination } from "@/lab/experiments/pagination";
import { otpInput } from "@/lab/experiments/otp-input";
import { passwordInput } from "@/lab/experiments/password-input";
import { popover } from "@/lab/experiments/popover";
import { progress } from "@/lab/experiments/progress";
import { radio } from "@/lab/experiments/radio";
import { segmentedControl } from "@/lab/experiments/segmented-control";
import { rating } from "@/lab/experiments/rating";
import { select } from "@/lab/experiments/select";
import { slider } from "@/lab/experiments/slider";
import { switchExperiment } from "@/lab/experiments/switch";
import { tabs } from "@/lab/experiments/tabs";
import { textarea } from "@/lab/experiments/textarea";
import { tree } from "@/lab/experiments/tree";
import { tooltip } from "@/lab/experiments/tooltip";
import { timeInput } from "@/lab/experiments/time-input";
import { timeline } from "@/lab/experiments/timeline";
import { toastExperiment } from "@/lab/experiments/toast";
import { toggle } from "@/lab/experiments/toggle";
import { tokenInput } from "@/lab/experiments/token-input";
import { fileInput } from "@/lab/experiments/file-input";
import { triggerMenu } from "@/lab/experiments/trigger-menu";
import { navigationMenu } from "@/lab/experiments/navigation-menu";
import { resizable } from "@/lab/experiments/resizable";
import { hoverCard } from "@/lab/experiments/hover-card";
import { toolbar } from "@/lab/experiments/toolbar";
import { imageCropper } from "@/lab/experiments/image-cropper";
import { waterfall } from "@/lab/experiments/waterfall";
import { scrollArea } from "@/lab/experiments/scroll-area";
import { avatar } from "@/lab/experiments/avatar";
import { label } from "@/lab/experiments/label";
import { preferences } from "@/lab/experiments/preferences";
import { separator } from "@/lab/experiments/separator";

const experiments = [
  select,
  combobox,
  field,
  tabs,
  numberInput,
  otpInput,
  dialog,
  drawer,
  colorPicker,
  button,
  input,
  accordion,
  checkbox,
  switchExperiment,
  slider,
  radio,
  textarea,
  toggle,
  segmentedControl,
  popover,
  menu,
  collapsible,
  alertDialog,
  toastExperiment,
  autocomplete,
  datePicker,
  passwordInput,
  listbox,
  tree,
  tooltip,
  menubar,
  dateInput,
  timeInput,
  progress,
  meter,
  timeline,
  rating,
  command,
  pagination,
  calendar,
  carousel,
  tokenInput,
  fileInput,
  triggerMenu,
  navigationMenu,
  resizable,
  hoverCard,
  toolbar,
  imageCropper,
  waterfall,
  scrollArea,
  avatar,
  label,
  separator,
  preferences,
].toSorted((a, b) => a.name.localeCompare(b.name, "en"));

export { experiments };
