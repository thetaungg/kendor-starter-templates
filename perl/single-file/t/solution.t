use strict;
use warnings;
use Test2::V0;
use FindBin;

require "$FindBin::Bin/../solution.pl";

is(solve(2), 4, 'doubles two');

done_testing;
