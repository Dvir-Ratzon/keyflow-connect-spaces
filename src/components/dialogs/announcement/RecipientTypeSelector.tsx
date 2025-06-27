
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';

interface RecipientTypeSelectorProps {
  recipientType: string;
  onRecipientTypeChange: (type: string) => void;
}

const RecipientTypeSelector = ({ recipientType, onRecipientTypeChange }: RecipientTypeSelectorProps) => {
  return (
    <div className="space-y-3">
      <Label>נמעני ההודעה</Label>
      <RadioGroup
        value={recipientType}
        onValueChange={onRecipientTypeChange}
        className="space-y-2"
      >
        <div className="flex items-center justify-start space-x-2 space-x-reverse">
          <RadioGroupItem value="all" id="all" />
          <Label htmlFor="all" className="cursor-pointer">כל הדיירים בפרויקט</Label>
        </div>
        <div className="flex items-center justify-start space-x-2 space-x-reverse">
          <RadioGroupItem value="specific" id="specific" />
          <Label htmlFor="specific" className="cursor-pointer">דיירים ספציפיים</Label>
        </div>
      </RadioGroup>
    </div>
  );
};

export default RecipientTypeSelector;
