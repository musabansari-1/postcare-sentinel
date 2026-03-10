// export function generateInitialSchedule(diagnosis) {
//   const today = new Date();
//   let days = [];

//   if (diagnosis === "CHF") {
//     days = [1, 2, 3, 5, 7];
//   } else if (diagnosis === "Post-Surgical") {
//     days = [1, 3, 7];
//   } else {
//     days = [1, 3];
//   }

//   return days.map(d => {
//     const date = new Date(today);
//     date.setDate(today.getDate() + d);
//     return date;
//   });
// }

// export function generateInitialSchedule() {
//   const date = new Date();
//   date.setDate(date.getDate() + 1);
//   return date;
// }

export function generateInitialSchedule() {
  const date = new Date();
  date.setMinutes(date.getMinutes() + 1);
  return date;
}