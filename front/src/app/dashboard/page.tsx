import { getHealth } from "@/services/helth.service";

export default async function Dashboard() {
    let health = null;

    try {
        health = await getHealth();
    } catch (error) {
        console.error("No se pudo consultar la API:", error);
    }

    if (!health) {
        return <div>La API no está corriendo.</div>;
    }

    return <div>API funcionando. Versión: {health.version}</div>;
}
