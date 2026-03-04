import React from 'react'

interface ReusableCardProps {
    children: React.ReactNode;
}

export const ReusableCard = ({ children }: ReusableCardProps) => {
  return (
    <div className="relative rounded-sm border border-black/10 shadow-lg  bg-[#ffffff] text-black p-5 w-96">
      {children}
    </div>
  )
}
