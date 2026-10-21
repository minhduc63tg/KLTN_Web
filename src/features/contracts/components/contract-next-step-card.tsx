import { ArrowRight, Route } from 'lucide-react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

import type { Contract } from '../types/contract';
import { getContractNextStep } from '../utils/contract-next-step';

export function ContractNextStepCard({ contract }: { contract: Contract }) {
  const step = getContractNextStep(
    contract.status,
    contract.versionCount,
    contract.signingVersionId,
    contract.status === 'EXPIRED' && Boolean(contract.closedAt),
  );

  return (
    <Card className="border-primary/15 bg-primary/[0.035]">
      <CardHeader>
        <div className="bg-primary/10 text-primary ring-primary/10 mb-2 flex size-10 items-center justify-center rounded-xl ring-1">
          <Route aria-hidden="true" className="size-5" />
        </div>
        <CardTitle>{step.title}</CardTitle>
        <CardDescription>{step.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <Button asChild className="w-full sm:w-auto">
          <Link to={`/app/contracts/${contract.id}/${step.route}`}>
            {step.actionLabel}
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
