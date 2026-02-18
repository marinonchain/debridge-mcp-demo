export default function Welcome() {
  return (
    <div className="flex flex-col items-center justify-center text-center flex-1 gap-4 min-h-[300px] px-5 py-10">
      <p className="text-xs font-semibold uppercase tracking-widest text-lime opacity-80">deBridge MCP Demo</p>
      <h2 className="text-[28px] max-sm:text-[22px] font-bold tracking-[-0.03em] text-white-custom">Swap any token, any chain.</h2>
      <p className="text-gray-custom text-[15px]">Tell the AI what you want to trade — it handles the rest.</p>
    </div>
  );
}
