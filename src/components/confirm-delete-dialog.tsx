"use client";

type ConfirmDeleteDialogProps = {
  action: (formData: FormData) => Promise<void> | void;
  label?: string;
};

export function ConfirmDeleteDialog({
  action,
  label = "Delete",
}: ConfirmDeleteDialogProps) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm("ลบ prompt นี้ใช่ไหม?")) {
          event.preventDefault();
        }
      }}
    >
      <button className="button-danger" type="submit">
        {label}
      </button>
    </form>
  );
}
