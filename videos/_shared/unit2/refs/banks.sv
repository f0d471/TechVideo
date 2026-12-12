// Teaching collector. No vendor RTL. Fixed priority, two sources, four read banks.
module banks(input logic clk,reset,ready,input logic [4:0] rs0,rs1,
 output logic [1:0] fired,done,output logic finish);
 always_comb begin
   fired[0]=ready && !done[0];
   fired[1]=ready && !done[1] && (!fired[0] || rs0[1:0]!=rs1[1:0]);
   finish=ready && (&(fired|done));
 end
 always_ff @(posedge clk) if(reset||finish)done<=0;else done<=done|fired;
endmodule
module tb;
 reg clk=0,reset=1,ready=1;reg [4:0] a=1,b=2;
 wire [1:0] grant,done;wire finish;
 banks dut(clk,reset,ready,a,b,grant,done,finish);
 task tick(input integer expected);
 begin
 #1;
 if(!reset)begin
 $display("R%0d R%0d ready=%b done=%b grant=%b finish=%b",a,b,ready,done,grant,finish);
 if({grant,finish}!==expected[2:0])$fatal;
 end
 clk=1;#1;clk=0;
 end endtask
 initial begin
 tick(0);reset=0;tick(7);b=5;tick(2);ready=0;tick(0);ready=1;tick(5);b=2;tick(7);$finish;
 end
endmodule
