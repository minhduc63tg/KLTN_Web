import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  BookOpenCheck,
  Bot,
  CalendarDays,
  FileSearch,
  LoaderCircle,
  RefreshCw,
  Scale,
  UsersRound,
  WalletCards,
} from 'lucide-react';
import { toast } from 'sonner';

import { CopyableValue } from '@/components/common/copyable-value';
import { OperationError } from '@/components/common/operation-error';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  contractKeys,
  contractVersionKeys,
} from '@/features/contracts/api/contract-keys';
import type { Contract } from '@/features/contracts/types/contract';
import type { ContractVersion } from '@/features/contracts/types/contract-version';
import { formatDateTime } from '@/lib/formatters/date';

import { extractContractVersion } from '../api/ai-extraction-api';
import type { ContractExtractionResponse } from '../types/contract-extraction';
import { getAiExtractionErrorMessage } from '../utils/ai-extraction-error-message';
import { readStoredContractExtraction } from '../utils/contract-extraction-parser';

interface ContractExtractionPanelProps {
  contract: Contract;
  version: ContractVersion;
}

const amountFormatter = new Intl.NumberFormat('vi-VN');

/** Shows the amount only when one was found; a currency alone is not a value. */
function formatContractValue(
  totalValue: string | null,
  currency: string | null,
): string {
  const amount = totalValue?.trim();
  if (!amount) return 'Không tìm thấy';

  // Digits only: "45.000" is already Vietnamese-grouped, not the decimal 45.
  const formatted = /^\d+$/.test(amount)
    ? amountFormatter.format(Number(amount))
    : amount;
  return currency?.trim() ? `${formatted} ${currency.trim()}` : formatted;
}

function TextList({ empty, items }: { empty: string; items: string[] }) {
  return items.length ? (
    <ul className="text-muted-foreground list-disc space-y-2 pl-5 text-sm leading-6">
      {items.map((item, index) => (
        <li key={`${index}-${item}`}>{item}</li>
      ))}
    </ul>
  ) : (
    <p className="text-muted-foreground text-sm">{empty}</p>
  );
}

function Result({ result }: { result: ContractExtractionResponse }) {
  const { data } = result;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="info">{result.provider}</Badge>
        <Badge variant="outline">{result.model}</Badge>
        <Badge variant={result.cached ? 'secondary' : 'success'}>
          {result.cached ? 'Kết quả đã lưu' : 'Vừa trích xuất'}
        </Badge>
        <span className="text-muted-foreground text-xs">
          {formatDateTime(result.extractedAt)}
        </span>
      </div>

      <Alert className="border-warning/30 bg-warning-soft/40">
        <Scale aria-hidden="true" />
        <AlertTitle>Cần người dùng kiểm tra lại</AlertTitle>
        <AlertDescription>{result.disclaimer}</AlertDescription>
      </Alert>

      {data.warnings.length ? (
        <Alert className="border-destructive/30 bg-destructive/5">
          <AlertTriangle aria-hidden="true" />
          <AlertTitle>Cảnh báo từ quá trình trích xuất</AlertTitle>
          <AlertDescription>{data.warnings.join(' • ')}</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="shadow-none">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <FileSearch aria-hidden="true" className="text-primary size-4" />
              Tổng quan tài liệu
            </CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground space-y-3 text-sm">
            <p>
              <span className="text-foreground font-medium">Tiêu đề:</span>{' '}
              {data.documentTitle ?? 'Không tìm thấy'}
            </p>
            <p>
              <span className="text-foreground font-medium">Số hợp đồng:</span>{' '}
              {data.contractNumber ?? 'Không tìm thấy'}
            </p>
            <p>
              <span className="text-foreground font-medium">Loại:</span>{' '}
              {data.contractType ?? 'Không tìm thấy'}
            </p>
            <p className="leading-6">
              <span className="text-foreground font-medium">Tóm tắt:</span>{' '}
              {data.summary ?? 'Không tìm thấy'}
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-none">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CalendarDays
                aria-hidden="true"
                className="text-primary size-4"
              />
              Thời gian và giá trị
            </CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground space-y-3 text-sm">
            <p>
              <span className="text-foreground font-medium">Ngày ký:</span>{' '}
              {data.signedDate ?? 'Không tìm thấy'}
            </p>
            <p>
              <span className="text-foreground font-medium">Hiệu lực:</span>{' '}
              {data.effectiveDate ?? 'Không tìm thấy'}
            </p>
            <p>
              <span className="text-foreground font-medium">Hết hạn:</span>{' '}
              {data.expiryDate ?? 'Không tìm thấy'}
            </p>
            <p>
              <span className="text-foreground font-medium">Giá trị:</span>{' '}
              {formatContractValue(data.totalValue, data.currency)}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <UsersRound aria-hidden="true" className="text-primary size-4" />
            Các bên tham gia
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2">
          {data.parties.length ? (
            data.parties.map((party, index) => (
              <div
                className="bg-surface-subtle/70 border-border/60 rounded-xl border p-4 text-sm"
                key={`${index}-${party.name}`}
              >
                <p className="font-semibold">{party.name}</p>
                <p className="text-muted-foreground mt-1">
                  {party.role ?? 'Chưa xác định vai trò'}
                </p>
                {party.representative ? (
                  <p className="mt-2">Đại diện: {party.representative}</p>
                ) : null}
                {party.taxCode ? <p>Mã số thuế: {party.taxCode}</p> : null}
                {party.address ? <p>Địa chỉ: {party.address}</p> : null}
              </div>
            ))
          ) : (
            <p className="text-muted-foreground text-sm">
              Không tìm thấy thông tin các bên.
            </p>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="shadow-none">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <WalletCards aria-hidden="true" className="text-primary size-4" />
              Điều khoản thanh toán
            </CardTitle>
          </CardHeader>
          <CardContent>
            <TextList
              empty="Không tìm thấy điều khoản thanh toán."
              items={data.paymentTerms}
            />
          </CardContent>
        </Card>
        <Card className="shadow-none">
          <CardHeader>
            <CardTitle className="text-base">Điều khoản chính</CardTitle>
          </CardHeader>
          <CardContent>
            <TextList
              empty="Không tìm thấy điều khoản chính."
              items={data.keyTerms}
            />
          </CardContent>
        </Card>
        <Card className="shadow-none">
          <CardHeader>
            <CardTitle className="text-base">Nghĩa vụ</CardTitle>
          </CardHeader>
          <CardContent>
            {data.obligations.length ? (
              <ul className="space-y-3">
                {data.obligations.map((item, index) => (
                  <li
                    className="bg-surface-subtle/70 rounded-xl p-3 text-sm"
                    key={`${index}-${item.description}`}
                  >
                    <p className="font-medium">
                      {item.party ?? 'Chưa xác định bên chịu trách nhiệm'}
                    </p>
                    <p className="text-muted-foreground mt-1 leading-6">
                      {item.description}
                    </p>
                    {item.dueDate ? (
                      <p className="mt-1 text-xs">Hạn: {item.dueDate}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground text-sm">
                Không tìm thấy nghĩa vụ.
              </p>
            )}
          </CardContent>
        </Card>
        <Card className="shadow-none">
          <CardHeader>
            <CardTitle className="text-base">
              Chấm dứt và luật áp dụng
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <TextList
              empty="Không tìm thấy điều khoản chấm dứt."
              items={data.terminationTerms}
            />
            <p className="text-muted-foreground text-sm">
              <span className="text-foreground font-medium">Luật áp dụng:</span>{' '}
              {data.governingLaw ?? 'Không tìm thấy'}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <BookOpenCheck aria-hidden="true" className="text-primary size-4" />
            Tham chiếu tài liệu nguồn
          </CardTitle>
          <CardDescription>
            Đối chiếu các trích đoạn này với file gốc trước khi sử dụng kết quả
            AI.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {data.sourceReferences.length ? (
            <ul className="space-y-3">
              {data.sourceReferences.map((reference, index) => (
                <li
                  className="bg-surface-subtle/70 border-border/60 rounded-xl border p-3 text-sm"
                  key={`${reference.field}-${reference.page ?? 'unknown'}-${index}`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{reference.field}</span>
                    <Badge variant="outline">
                      {reference.page
                        ? `Trang ${reference.page}`
                        : 'Chưa xác định trang'}
                    </Badge>
                    <Badge
                      variant={
                        reference.confidence === 'LOW' ? 'warning' : 'secondary'
                      }
                    >
                      Độ tin cậy {reference.confidence.toLowerCase()}
                    </Badge>
                  </div>
                  <blockquote className="text-muted-foreground mt-2 border-l-2 pl-3 leading-6">
                    “{reference.excerpt}”
                  </blockquote>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground text-sm">
              AI không cung cấp được tham chiếu nguồn đáng tin cậy. Hãy kiểm tra
              trực tiếp tài liệu.
            </p>
          )}
        </CardContent>
      </Card>

      <CopyableValue
        label="SHA-256 của file nguồn AI đã đọc"
        value={result.sourceFileHash}
      />
    </div>
  );
}

export function ContractExtractionPanel({
  contract,
  version,
}: ContractExtractionPanelProps) {
  const queryClient = useQueryClient();
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const stored = readStoredContractExtraction(
    version.extractedData,
    contract.id,
    version.id,
    version.fileHash,
  );
  const mutation = useMutation({
    mutationFn: (refresh: boolean) =>
      extractContractVersion(contract.id, version.id, refresh),
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({
        queryKey: contractKeys.detail(contract.id),
      });
      await queryClient.invalidateQueries({
        queryKey: contractVersionKeys.detail(contract.id, version.id),
      });
      toast.success(
        response.cached
          ? 'Đã tải kết quả AI đã lưu.'
          : 'AI đã trích xuất và lưu kết quả để rà soát.',
      );
    },
  });
  const result = mutation.data ?? stored;
  const canExtract = !contract.archivedAt;

  return (
    <section aria-labelledby="ai-extraction-title" className="space-y-6">
      <Card className="border-info/20 bg-info-soft/20">
        <CardHeader>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="flex items-start gap-3">
              <span className="bg-info-soft text-info-foreground ring-info/10 flex size-10 shrink-0 items-center justify-center rounded-xl ring-1">
                <Bot aria-hidden="true" className="size-5" />
              </span>
              <div>
                <CardTitle id="ai-extraction-title">
                  Trích xuất hợp đồng bằng AI
                </CardTitle>
                <CardDescription className="mt-1">
                  Gemini đọc chính file của phiên bản này, kiểm tra lại SHA-256
                  và trả về dữ liệu có cấu trúc để bạn rà soát.
                </CardDescription>
              </div>
            </div>
            {canExtract ? (
              result ? (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      disabled={mutation.isPending || !privacyAccepted}
                      type="button"
                      variant="outline"
                    >
                      <RefreshCw aria-hidden="true" />
                      Trích xuất lại
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        Yêu cầu AI đọc lại tài liệu?
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        Kết quả hiện tại sẽ được thay thế. Thao tác này tạo một
                        yêu cầu mới tới Gemini và có thể phát sinh chi phí API.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Huỷ</AlertDialogCancel>
                      <AlertDialogAction
                        disabled={!privacyAccepted}
                        onClick={() => mutation.mutate(true)}
                      >
                        Xác nhận trích xuất lại
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              ) : (
                <Button
                  disabled={mutation.isPending || !privacyAccepted}
                  onClick={() => mutation.mutate(false)}
                  type="button"
                >
                  {mutation.isPending ? (
                    <LoaderCircle aria-hidden="true" className="animate-spin" />
                  ) : (
                    <FileSearch aria-hidden="true" />
                  )}
                  {mutation.isPending
                    ? 'AI đang phân tích…'
                    : 'Trích xuất bằng AI'}
                </Button>
              )
            ) : null}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {canExtract ? (
            <Alert className="border-info/30 bg-background/70">
              <AlertTitle>Quyền riêng tư khi dùng AI</AlertTitle>
              <AlertDescription className="space-y-3">
                <p>
                  Khi bạn yêu cầu trích xuất, toàn bộ file của phiên bản này
                  được gửi tới Google Gemini. Hệ thống cố gắng xóa file tạm trên
                  Gemini sau khi xử lý; việc lưu giữ phía nhà cung cấp vẫn phụ
                  thuộc cấu hình và chính sách dịch vụ. AI không tự chạy và kết
                  quả luôn cần người dùng kiểm tra.
                </p>
                <label className="text-foreground flex cursor-pointer items-start gap-2 text-sm">
                  <input
                    checked={privacyAccepted}
                    className="border-input mt-0.5 size-4 rounded"
                    onChange={(event) =>
                      setPrivacyAccepted(event.target.checked)
                    }
                    type="checkbox"
                  />
                  <span>
                    Tôi hiểu và đồng ý gửi file này tới Gemini để trích xuất.
                  </span>
                </label>
              </AlertDescription>
            </Alert>
          ) : null}
          {!canExtract ? (
            <Alert>
              <AlertTitle>Hợp đồng đã được lưu trữ</AlertTitle>
              <AlertDescription>
                Không thể tạo hoặc làm mới kết quả AI cho hợp đồng đã lưu trữ.
                Kết quả đã lưu vẫn được hiển thị bên dưới.
              </AlertDescription>
            </Alert>
          ) : null}
          <p className="text-muted-foreground text-xs leading-5">
            AI không tự động sửa tiêu đề, đối tác, ngày hiệu lực hoặc bất kỳ dữ
            liệu nghiệp vụ chính thức nào của hợp đồng.
          </p>
          <OperationError
            message={
              mutation.isError
                ? getAiExtractionErrorMessage(mutation.error)
                : null
            }
          />
        </CardContent>
      </Card>

      {result ? <Result result={result} /> : null}
    </section>
  );
}
