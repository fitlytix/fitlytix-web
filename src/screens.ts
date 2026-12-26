// Every photo of the app on the site: whose phone it is on, and what the screen says, for people who can't see it.
// The photos are the real app, signed in to a made-up gym. tools/images.ts puts them in assets/screens, one of each in every look.
export type Whose = 'owner' | 'trainer' | 'member';

export const SCREENS = {
  owner: ['owner', '12 sessions today: 4 done, 2 on now, 5 trainers. Karthik Nair and Priya Sundaram are training with Arjun. Revathi, Vikram and Tara come later.'],
  needs: ['owner', 'Needs you: Sanjay Iyer has left and 5 members are still with them. 5 sessions to mark. 2 members gone quiet, Rahul Chandran and Swathi Reddy, with WhatsApp and call beside each.'],
  rankings: ['owner', 'Trainers ranked by Squad Score: Arjun 89, Divya 81, Kavitha 79, Sanjay 79, Meera 73, Rohan 60.'],
  numbers: ['owner', 'This month: 263 sessions, 197 done, 66 missed, 75 percent attendance. Below that, the same for each trainer.'],
  quiet: ['owner', 'Gone quiet for 7 days or more: Rahul Chandran, 16 days, and Swathi Reddy, 12 days. WhatsApp and call are beside each name.'],
  schedule: ['owner', 'The gym’s schedule for Saturday 26 December, with 12 sessions, whose they are and which are done, missed or on now.'],
  hand1: ['owner', 'Who takes 5 clients? Arjun, Divya, Kavitha, Meera and Rohan, with how many clients each has now.'],
  hand2: ['owner', '5 clients to Meera. Move 40 upcoming sessions too: on. Keep 5 meal plans going: on. All past sessions, notes and measurements move with them.'],
  today: ['trainer', 'Arjun’s phone: Karthik Nair is training now, Push Day, 10 minutes left. Take care: old right shoulder impingement. A Start training button.'],
  train: ['trainer', 'Bench Press. Last time: 4 sets of 6 at 67.5 kg. The weight is filled in, two of four sets are ticked and the rest timer says 2:00.'],
  workouts: ['trainer', 'The gym’s own workouts, ready to use: Beginner Full Body, Fat Loss Circuit, Push Pull Legs and Strength Foundations.'],
  clients: ['trainer', 'Arjun’s six clients, with when each of them last trained.'],
  tmember: ['trainer', 'Karthik’s page: be careful with an old right shoulder impingement, 9 of the last 10 sessions done, and the next three sessions.'],
  tprogress: ['trainer', 'Karthik’s weight: 69.2 kg, 7 kg less than on 5 July, drawn as a chart.'],
  me: ['member', 'Karthik’s phone: today at 5:30 PM, Push Day with Arjun. 3 of 4 sessions done this week. Today’s food, 3 of 4 meals eaten.'],
  progress: ['member', 'Karthik’s weight as a chart: from 76.2 kg on 5 July down to 69.2 kg.'],
  stronger: ['member', 'Getting stronger, over the last 5 sessions: Leg Press up 5 kg. Barbell Row, Barbell Squat, Bench Press and Deadlift up 2.5 kg.'],
  lift: ['member', 'Karthik’s Bench Press as a chart that climbs from 57.5 kg on 14 October to 67.5 kg on 21 December.'],
  food: ['member', 'Today’s food: 1487 of 1850 calories. Idli and sambar for breakfast, rice and chicken curry for lunch and a snack are ticked. Dinner is still to come.'],
  exercises: ['member', 'The list of exercises, with search and buttons for push, pull, legs, core and cardio.'],
  body: ['member', 'The chest lit up on the 3D body, with what it does and the 20 exercises that train it most.'],
  looks: ['member', 'How it looks: Sand, Gold and Sprint at the top, white, two-tone or dark, a button to make your own colour, and more colours below.'],
  signin: ['member', 'The app’s sign-in page, with boxes for email and password.'],
} satisfies Record<string, [Whose, string]>;
export type Screen = keyof typeof SCREENS;
