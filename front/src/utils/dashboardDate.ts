const ARGENTINA_TIME_ZONE = "America/Argentina/Buenos_Aires";

export const getGreeting = (hour: number) => {
    if (hour < 12) return "Buenos días";
    if (hour < 20) return "Buenas tardes";
    return "Buenas noches";
};

export const formatDashboardDate = (date: Date) =>
    new Intl.DateTimeFormat("es-AR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        timeZone: ARGENTINA_TIME_ZONE,
    })
        .format(date)
        .toLocaleUpperCase("es-AR");
