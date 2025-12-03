export const Test = () => {
    return (
      // 1. Test Layout: Full màn hình, căn giữa (flex, justify-center, items-center)
      // 2. Test Màu nền: bg-slate-100
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-slate-100 gap-6">
        
        {/* 3. Test Typography & Màu chữ */}
        <h1 className="text-4xl font-bold text-blue-600">
          Tailwind CSS v4 is Working! 🚀
        </h1>
  
        {/* 4. Test Card, Shadow, Rounded */}
        <div className="p-8 bg-white shadow-xl rounded-2xl border border-gray-200 text-center max-w-md">
          <p className="text-gray-600 mb-6">
            Nếu bạn nhìn thấy cái Card này đẹp đẽ, có bóng đổ (shadow),
            chữ màu xám và nút bấm bên dưới, nghĩa là cấu hình đã OK.
          </p>
  
          {/* 5. Test Hover & Transition */}
          <button className="px-6 py-3 bg-indigo-500 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-opacity-75 transition-all duration-300 cursor-pointer">
            Hover vào tôi đi
          </button>
        </div>
  
        {/* 6. Test Animation (Spinner mà bạn muốn test trước đó) */}
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-gray-500">Spinner Test:</span>
          <div className="w-10 h-10 border-4 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
  
      </div>
    );
  };