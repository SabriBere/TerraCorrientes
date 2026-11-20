"use client";

import { useState } from "react";
import Button from "@/commons/buttons/Button";

const RegisterPage = () => {
    const [isSaving, setIsSaving] = useState(false);

    const handleSave = async () => {
        setIsSaving(true);

        await new Promise((resolve) => {
            setTimeout(resolve, 2000);
        });

        setIsSaving(false);
    };

    return (
        <div>
            <Button
                loading={isSaving}
                loadingLabel="Guardando…"
                onClick={handleSave}
                disabled={isSaving}
            >
                Guardar
            </Button>
        </div>
    );
};

export default RegisterPage;