import React from "react";
import Lottie from "react-lottie-player";

const Animation = ({ width, height, animationData, isOnce, isStopped }) => {
  return (
    <Lottie
      animationData={animationData}
      play={!isStopped}
      loop={!isOnce}
      style={{
        width: width ? width : "50px",
        height: height ? height : "50px",
      }}
    />
  );
};

Animation.defaultProps = {
  isOnce: false,
  autoplay: true,
  isStopped: false,
};

export default Animation;
