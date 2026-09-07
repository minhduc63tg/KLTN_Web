import { useMutation } from '@tanstack/react-query';
import { FileSearch } from 'lucide-react';
import { toast } from 'sonner';

import { EmptyState } from '@/components/common/empty-state';
import { PageHeader } from '@/components/common/page-header';
import { hashDocumentFile } from '@/features/hashing/api/hashing-api';
import { FileHashResultCard } from '@/features/hashing/components/file-hash-result-card';
import { HashingFileForm } from '@/features/hashing/components/hashing-file-form';

export function HashingPage() {
  const hashMutation = useMutation({ mutationFn: hashDocumentFile });

  const handleHash = async (file: File) => {
    await hashMutation.mutateAsync(file);
    toast.success('Đã tính SHA-256 hash của tệp.');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        description="Tính mã SHA-256 từ nội dung PDF, PNG hoặc JPEG để đối chiếu và khai báo tài liệu."
        eyebrow="Công cụ"
        title="Tính hash tài liệu"
      />

      <div className="grid items-start gap-6 xl:grid-cols-2">
        <HashingFileForm
          onFileChange={() => hashMutation.reset()}
          onHash={handleHash}
        />
        {hashMutation.data ? (
          <FileHashResultCard
            key={`${hashMutation.data.fileName}:${hashMutation.data.fileHash}`}
            result={hashMutation.data}
          />
        ) : (
          <EmptyState
            className="min-h-80"
            description="Kéo thả hoặc chọn một file hợp lệ để nhận mã SHA-256."
            icon={FileSearch}
            title="Chưa có kết quả hash"
          />
        )}
      </div>
    </div>
  );
}
