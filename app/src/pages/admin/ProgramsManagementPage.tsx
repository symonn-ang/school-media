import { useEffect, useMemo, useState } from "react";
import { Plus, Search, Pencil, Trash2, GraduationCap } from "lucide-react";

import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import LoadingSpinner from "../../components/ui/LoadingSpinner";

import userService, {
    type AcademicProgram,
} from "../../services/userService";

function getErrorMessage(error: unknown): string {
    const apiError = error as {
        response?: {
            data?: string | {
                message?: string;
                title?: string;
            };
        };
    };

    const data = apiError.response?.data;

    if (typeof data === "string") return data;

    return (
        data?.message ||
        data?.title ||
        "Something went wrong. Please try again."
    );
}

export default function ProgramsManagementPage() {
    const [programs, setPrograms] = useState<AcademicProgram[]>([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [programName, setProgramName] = useState("");

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);

    const [editingProgram, setEditingProgram] =
        useState<AcademicProgram | null>(null);

    const [selectedProgram, setSelectedProgram] =
        useState<AcademicProgram | null>(null);

    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState("");

    const fetchPrograms = async () => {
        try {
            setLoading(true);
            const data = await userService.getAcademicPrograms();
            setPrograms(data);
            setError("");
        } catch (error) {
            setError(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPrograms();
    }, []);

    const filteredPrograms = useMemo(() => {
        return programs.filter((program) =>
            program.programName
                .toLowerCase()
                .includes(search.toLowerCase())
        );
    }, [programs, search]);

    const openAddModal = () => {
        setEditingProgram(null);
        setProgramName("");
        setError("");
        setIsFormOpen(true);
    };

    const openEditModal = (program: AcademicProgram) => {
        setEditingProgram(program);
        setProgramName(program.programName);
        setError("");
        setIsFormOpen(true);
    };

    const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const trimmedName = programName.trim();

        if (!trimmedName) {
            setError("Program name is required.");
            return;
        }

        try {
            setSaving(true);
            setError("");

            if (editingProgram) {
                await userService.editAcademicProgram(
                    editingProgram.programID,
                    trimmedName
                );
            } else {
                await userService.addAcademicProgram(trimmedName);
            }

            setIsFormOpen(false);
            setProgramName("");
            setEditingProgram(null);

            await fetchPrograms();
        } catch (error) {
            setError(getErrorMessage(error));
        } finally {
            setSaving(false);
        }
    };

    const openDeleteModal = (program: AcademicProgram) => {
        setSelectedProgram(program);
        setError("");
        setIsDeleteOpen(true);
    };

    const handleDelete = async () => {
        if (!selectedProgram) return;

        try {
            setDeleting(true);
            setError("");

            await userService.deleteAcademicProgram(
                selectedProgram.programID
            );

            setIsDeleteOpen(false);
            setSelectedProgram(null);

            await fetchPrograms();
        } catch (error) {
            setError(getErrorMessage(error));
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mt-4">
                <div className="ml-5">
                    <h1 className="text-2xl font-bold text-primary">
                        Overview
                    </h1>
                </div>

                <Button onClick={openAddModal} className="mr-5">
                    <span className="flex items-center gap-2">
                        <Plus size={18} />
                        Add Program
                    </span>
                </Button>
            </div>

            <Card className="p-4 space-y-4">
                <div className="relative">
                    <Search
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
                    />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search academic programs..."
                        className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-border bg-background text-text-primary outline-none focus:border-brand-red"
                    />
                </div>
            </Card>

            <div className="flex items-center justify-between ml-5">
                <h2 className="font-semibold text-text-primary">
                    Programs ({filteredPrograms.length})
                </h2>
            </div>

            {loading ? (
                <div className="flex justify-center py-12">
                    <LoadingSpinner size="lg" />
                </div>
            ) : error && programs.length === 0 ? (
                <Card className="p-6 text-center">
                    <p className="text-sm text-red-500">{error}</p>
                    <Button
                        variant="outline"
                        className="mt-4"
                        onClick={fetchPrograms}
                    >
                        Try Again
                    </Button>
                </Card>
            ) : filteredPrograms.length === 0 ? (
                <Card className="p-10 text-center">
                    <GraduationCap
                        size={36}
                        className="mx-auto text-text-secondary mb-3"
                    />
                    <p className="font-medium text-text-primary">
                        No programs found
                    </p>
                    <p className="text-sm text-text-secondary mt-1">
                        Try another search or add a new academic program.
                    </p>
                </Card>
            ) : (
                <div className="space-y-3">
                    {filteredPrograms.map((program) => (
                        <Card
                            key={program.programID}
                            className="p-4 flex items-center justify-between gap-4"
                        >
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="w-10 h-10 rounded-xl bg-brand-red/10 flex items-center justify-center shrink-0">
                                    <GraduationCap
                                        size={20}
                                        className="text-brand-red"
                                    />
                                </div>

                                <div className="min-w-0">
                                    <h3 className="font-semibold text-text-primary truncate">
                                        {program.programName}
                                    </h3>
                                    <p className="text-xs text-text-secondary">
                                        Program ID: {program.programID}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                                <Button
                                    variant="outline"
                                    onClick={() => openEditModal(program)}
                                    className="hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                                >
                                    <span className="flex items-center gap-2">
                                        <Pencil size={15} />
                                        Edit
                                    </span>
                                </Button>

                                <Button
                                    variant="outline"
                                    onClick={() => openDeleteModal(program)}
                                    className="hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                                >
                                    <span className="flex items-center gap-2 text-red-500">
                                        <Trash2 size={15} />
                                        Delete
                                    </span>
                                </Button>
                            </div>
                        </Card>
                    ))}
                </div>
            )}

            {/* Add / Edit Modal */}
            <Modal
                isOpen={isFormOpen}
                onClose={() => {
                    if (!saving) setIsFormOpen(false);
                }}
                title={editingProgram ? "Edit Program" : "Add Program"}
            >
                <form onSubmit={handleSave} className="space-y-4">
                    {error && (
                        <p className="text-sm text-red-500">{error}</p>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-text-primary mb-1.5">
                            Program Name
                        </label>
                        <input
                            type="text"
                            maxLength={150}
                            value={programName}
                            onChange={(e) => setProgramName(e.target.value)}
                            placeholder="Enter program name"
                            className="w-full px-3 py-2.5 rounded-lg border border-border bg-background text-text-primary outline-none focus:border-brand-red"
                            required
                        />
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                        <Button
                            variant="outline"
                            onClick={() => setIsFormOpen(false)}
                            disabled={saving}
                        >
                            Cancel
                        </Button>

                        <button
                            type="submit"
                            disabled={saving}
                            className="px-4 py-2 rounded-lg bg-brand-red text-white font-medium hover:opacity-90 disabled:opacity-50"
                        >
                            {saving
                                ? "Saving..."
                                : editingProgram
                                    ? "Save Changes"
                                    : "Create Program"}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Delete Confirmation Modal */}
            <Modal
                isOpen={isDeleteOpen}
                onClose={() => {
                    if (!deleting) setIsDeleteOpen(false);
                }}
                title="Delete Program"
            >
                <div className="space-y-4">
                    {error && (
                        <p className="text-sm text-red-500">{error}</p>
                    )}

                    <p className="text-sm text-text-secondary">
                        Are you sure you want to delete{" "}
                        <span className="font-semibold text-text-primary">
                            {selectedProgram?.programName}
                        </span>
                        ?
                        <br />
                        This action cannot be undone.
                    </p>

                    <div className="flex justify-end gap-2">
                        <Button
                            variant="outline"
                            onClick={() => setIsDeleteOpen(false)}
                            disabled={deleting}
                        >
                            Cancel
                        </Button>

                        <button
                            onClick={handleDelete}
                            disabled={deleting}
                            className="px-4 py-2 rounded-lg bg-red-600 text-white font-medium hover:opacity-90 disabled:opacity-50"
                        >
                            {deleting ? "Deleting..." : "Delete Program"}
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
