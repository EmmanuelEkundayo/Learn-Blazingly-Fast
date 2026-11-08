/**
 * Generates a clean, developer-tailored TikTok caption without emojis.
 */
export function getTikTokCaption(concept) {
  const title = concept?.title || 'Tech Concept'
  const domain = concept?.domain || 'Computer Science'

  return `The Visual Guide to ${title}.

Tech Concept of the Day: ${title}
Domain: ${domain}
Category: Visual Tech Dictionary for Developers

Can you solve the coding challenge on Slide 06? Drop your answer in the comments.

Explore 550+ interactive step-by-step visualizers:
learnblazinglyfast.tech (Visit site for GitHub repo link)

100% Free & Open Source developer education.

Like and share to support open-source developer tooling.

#coding #programming #developer #softwareengineer #computerscience #algorithms #learnblazinglyfast #webdev #frontend #systemdesign #codinginterview`
}

/**
 * Generates a clean, SEO-optimized Pinterest Pin title without emojis.
 */
export function getPinterestPinTitle(concept) {
  const title = concept?.title || 'Computer Science Concept'
  return `${title} | Visual Explanation & Complexity`
}

/**
 * Generates a clean, SEO-optimized Pinterest Pin description without emojis.
 */
export function getPinterestPinDescription(concept) {
  const title = concept?.title || 'Computer Science Concept'
  const domain = concept?.domain || 'DSA'
  const time = concept?.card?.time_complexity || 'N/A'
  const space = concept?.card?.space_complexity || 'N/A'
  const intuition = concept?.card?.intuition || ''

  return `Visual guide to ${title} (${domain}).

Time Complexity: ${time}
Space Complexity: ${space}

Intuition:
${intuition}

Master algorithms, data structures, and computer science concepts with free interactive visual step-by-step simulations:
https://learnblazinglyfast.tech/concept/${concept?.slug || ''}

#programming #coding #computerscience #algorithms #datastructures #learntocode #softwareengineering #webdev`
}

/**
 * Generates a clean YouTube Shorts title without emojis.
 */
export function getYouTubeShortsTitle(concept) {
  const title = concept?.title || 'Concept'
  return `${title} Explained Visually in 60s #Shorts`
}

/**
 * Generates a clean YouTube Shorts description without emojis.
 */
export function getYouTubeShortsDescription(concept) {
  const title = concept?.title || 'Concept'
  const domain = concept?.domain || 'Computer Science'
  const time = concept?.card?.time_complexity || 'N/A'
  const space = concept?.card?.space_complexity || 'N/A'

  return `The Visual Guide to ${title} (${domain}).

Time Complexity: ${time}
Space Complexity: ${space}

Interactive algorithm playground & step-by-step simulations:
https://learnblazinglyfast.tech/concept/${concept?.slug || ''}

#Shorts #programming #coding #computerscience #algorithms #tech #developer`
}
