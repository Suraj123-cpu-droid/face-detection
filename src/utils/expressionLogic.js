export function getExpression(blendshapes) {
  const getScore = (name) =>
    blendshapes.find((b) => b.categoryName === name)?.score || 0;

  const smileLeft = getScore("mouthSmileLeft");
  const smileRight = getScore("mouthSmileRight");
  const jawOpen = getScore("jawOpen");
  const browUp = getScore("browInnerUp");
  const frownLeft = getScore("mouthFrownLeft");
  const frownRight = getScore("mouthFrownRight");

  if (smileLeft > 0.5 && smileRight > 0.5) {
    return "Happy 😄";
  }

  if (jawOpen > 0.6 && browUp > 0.5) {
    return "Surprised 😲";
  }

  if (frownLeft > 0.5 && frownRight > 0.5) {
    return "Sad 😢";
  }

  return "Neutral 😐";
}