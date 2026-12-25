const behavioralInterview = {
  id: 'behavioral-interview',
  title: 'Behavioral Interview',
  color: 'violet',
  category: 'Career',
  description: 'Mastering the STAR method, handling common questions, and demonstrating soft skills',
  sections: [
    {
      title: 'The STAR Method',
      items: [
        { label: 'S - Situation', language: 'text', code: `Describe the specific event or situation`, note: 'Keep it brief; set the stage for the story' },
        { label: 'T - Task', language: 'text', code: `What did you need to accomplish?`, note: 'What was the specific goal or problem you faced?' },
        { label: 'A - Action', language: 'text', code: `Explain exactly what YOU did`, note: 'This is the most important part - focus on "I," not "we"' },
        { label: 'R - Result', language: 'text', code: `What was the outcome? Use metrics if possible.`, note: 'How did it end? What did you learn? What was the impact?' }
      ]
    },
    {
      title: 'Common Themes',
      items: [
        { label: 'Conflict Resolution', language: 'text', code: `"Tell me about a time you disagreed with a teammate"`, note: 'Focus on professionalism, empathy, and the eventual resolution' },
        { label: 'Handling Failure', language: 'text', code: `"Tell me about a time you made a mistake"`, note: 'Be honest; focus on how you took ownership and what you learned' },
        { label: 'Leadership', language: 'text', code: `"Tell me about a time you took initiative"`, note: 'Leadership isn’t just for managers - it’s about taking responsibility' },
        { label: 'Success & Impact', language: 'text', code: `"What is your proudest technical achievement?"`, note: 'Focus on the value you delivered to the business or users' }
      ]
    },
    {
      title: 'The "Introduction"',
      items: [
        { label: 'Tell me about yourself', language: 'text', code: `1. Past (Relevant background)\n2. Present (Current role & achievements)\n3. Future (Why you want this new role)`, note: 'Keep it to 2 minutes or less' },
        { label: 'Elevator Pitch', language: 'text', code: `"I am a [Role] with [X] years of experience specializing in [Tech]. My biggest impact was [Achievement]."`, note: 'Be concise and confident' }
      ]
    },
    {
      title: 'Strengths & Weaknesses',
      items: [
        { label: 'Identifying Strengths', language: 'text', code: `Choose 2-3 that are relevant to the job (e.g., adaptability, problem-solving, mentorship)`, note: 'Back them up with short examples' },
        { label: 'Handling Weaknesses', language: 'text', code: `Pick a real, non-essential weakness and explain how you are ACTIVELY improving it.`, note: 'Avoid "I work too hard" or "I am a perfectionist"' },
        { label: 'Self-Awareness', language: 'text', code: `Showing you know your limits and are coachable is a major green flag` }
      ]
    },
    {
      title: 'Why This Company?',
      items: [
        { label: 'Research the Mission', language: 'text', code: `"I admire how [Company] is leading the way in [Specific Area]..."`, note: 'Show you have done your homework' },
        { label: 'Connect to Tech Stack', language: 'text', code: `"I am excited to use [Tech] at scale because..."` },
        { label: 'Cultural Fit', language: 'text', code: `"I value [Value, e.g., transparency] which I saw mentioned in your culture blog..."` }
      ]
    },
    {
      title: 'Preparation Strategies',
      items: [
        { label: 'The Story Bank', language: 'text', code: `Prepare 5-7 versatile stories that can fit multiple different questions`, note: 'Practice them out loud!' },
        { label: 'Keywords from Job Description', language: 'text', code: `Identify the soft skills they mention (e.g., "collaborative," "fast-paced")`, note: 'Map your stories to these specific keywords' },
        { label: 'Mock Interviews', language: 'text', code: `Practice with a friend or use a recording tool to check your body language and tone`, note: 'Pay attention to "ums" and "likes"' }
      ]
    },
    {
      title: 'Questions for Interviewer',
      items: [
        { label: 'On Tech / Process', language: 'text', code: `"How do you handle technical debt while meeting deadlines?"\n"What does the code review process look like here?"` },
        { label: 'On Culture / Growth', language: 'text', code: `"How does the team handle failures or retrospectives?"\n"What is the most challenging thing the team is facing right now?"` },
        { label: 'On the Role', language: 'text', code: `"What does success look like for this role in the first 6 months?"` }
      ]
    },
    {
      title: 'Post-Interview',
      items: [
        { label: 'The Thank You Note', language: 'text', code: `Send within 24 hours. Mention a specific detail from the conversation.`, note: 'Reiterate your excitement for the role' },
        { label: 'Self-Reflection', language: 'text', code: `Write down the questions you were asked and how you answered while it’s fresh`, note: 'Use this to improve for the next one' }
      ]
    },
    {
      title: 'Worked Answers',
      items: [
        { label: 'Tell me about a conflict', language: 'text', code: `S  A teammate wanted to rewrite our payment service. I wanted to refactor it.\nT  We had six weeks before a contract deadline and needed one plan.\nA  I asked what worried them most: no tests, frequent outages. I proposed adding\n   tests around the worst module first, then comparing both options with data.\nR  We refactored three modules, shipped a week early, and outages dropped by half.\n   I learned to ask about the worry behind an opinion first.` },
        { label: 'Tell me about a failure', language: 'text', code: `S  I shipped a database migration that locked the orders table.\nT  Checkout was down, and it was my change.\nA  I rolled back within ten minutes, told support, and wrote up what happened.\n   Then I added a lock timeout and a rehearsal step for every migration.\nR  Twelve minutes of downtime, and no repeat in the following year.\nWhy it works: owns it, no blame, a lasting fix, a real number.` },
        { label: 'Turn a weak answer into a strong one', language: 'text', code: `Weak     "We improved the performance of the app."\nStrong   "I found that images were 80% of page weight, converted them to AVIF,\n          and cut load time from 4.1 to 1.8 seconds."\n\nI, not we. A specific action. A number, before and after.` },
      ]
    },
    {
      title: 'Question Bank',
      items: [
        { label: 'Practise these ten', language: 'text', code: `1. A project you are proud of\n 2. A time you disagreed with your manager\n 3. A time you missed a deadline\n 4. A decision made without enough information\n 5. Feedback that was hard to hear\n 6. Helping someone who was struggling\n 7. A time you simplified something\n 8. Handling two urgent things at once\n 9. Convincing people without having authority\n10. Something you learned quickly` },
        { label: 'What they are really checking', language: 'text', code: `Conflict        do you listen, and stay respectful?\nFailure         do you own it, and learn?\nLeadership      do you act without being told to?\nAmbiguity       do you make progress before everything is clear?\nPrioritising    do you say no, and explain why?` },
        { label: 'If you have little work experience', language: 'text', code: `Use course projects, volunteering, open source, part-time jobs, clubs, family duties.\nInterviewers score the behaviour, not the size of the company.` },
      ]
    },
    {
      title: 'Offers & Tricky Moments',
      items: [
        { label: 'Talking about salary', language: 'text', code: `Asked early      "I'd like to understand the role first. What range is budgeted?"\nGot an offer     "Thank you, I'm excited. Could I have until Friday to review it?"\nCounter          "Based on similar roles and my experience, I was hoping for X.\n                  Is there room to move?"\nThen             stop talking and let them answer\nAlso negotiable  start date, signing bonus, shares, holiday, remote days` },
        { label: 'When your mind goes blank', language: 'text', code: `"That's a good question. Let me think for a moment."   Ten seconds of silence is fine.\n"I haven't had exactly that, but something close was…"\n"Could you tell me a bit more about what you'd like to hear?"` },
        { label: 'Red flags to avoid', language: 'text', code: `Criticising a former boss or team\n"I have no weaknesses", or "I'm a perfectionist"\nAnswers longer than about two minutes\nNo questions at the end\nMaking up a story: follow-up questions expose it` },
      ]
    },
  ]
}

export default behavioralInterview
